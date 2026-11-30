import crypto from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import QRCode from 'qrcode';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} from '@simplewebauthn/server';
import { getPool } from '../db/pool.js';
import { requireAuth } from '../auth.js';
import { recordAudit } from '../audit.js';
import type { AppConfig } from '../config.js';
import {
  verifyPassword,
  hashPassword,
  hashSessionToken,
  parseCookies,
  generateTotpSecret,
  verifyTotpCode,
  buildTotpUri,
  encryptTotpSecret,
  decryptTotpSecret
} from '../services/authCrypto.js';

function getRpInfo(request: FastifyRequest, config: AppConfig) {
  const hostHeader = request.headers.host || 'localhost:3100';
  const rawHostname = hostHeader.split(':')[0];
  const safeHostname = /^[a-zA-Z0-9.-]+$/.test(rawHostname) ? rawHostname : 'localhost';
  const proto = request.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  return {
    rpName: 'D&T Competency Assessment Platform',
    rpID: config.WEBAUTHN_RP_ID || safeHostname,
    origin: config.WEBAUTHN_ORIGIN || `${proto}://${hostHeader}`
  };
}

async function issueSessionCookie(userId: string, reply: FastifyReply, config: AppConfig): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const pool = getPool();
  await pool.query(
    `INSERT INTO auth_sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [userId, tokenHash]
  );
  const secure = config.COOKIE_SECURE ? '; Secure' : '';
  reply.header(
    'Set-Cookie',
    `dt_session=${encodeURIComponent(rawToken)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800${secure}`
  );
}

async function verifyCurrentPassword(
  userId: string,
  currentPassword: string | undefined
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const pool = getPool();
  const res = await pool.query<{ password_hash: string | null }>(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );
  const hash = res.rows[0]?.password_hash ?? null;
  if (!hash) {
    return { ok: true };
  }
  if (!currentPassword) {
    return { ok: false, status: 400, error: 'Current password is required.' };
  }
  if (!verifyPassword(currentPassword, hash)) {
    return { ok: false, status: 401, error: 'Current password is incorrect.' };
  }
  return { ok: true };
}

async function revokeAllSessionsAndRotate(
  userId: string,
  reply: FastifyReply,
  config: AppConfig
): Promise<void> {
  const pool = getPool();
  await pool.query('DELETE FROM auth_sessions WHERE user_id = $1', [userId]);
  await issueSessionCookie(userId, reply, config);
}

const DUMMY_PASSWORD_HASH =
  '00000000000000000000000000000000:' + '0'.repeat(128);

export async function registerAuthRoutes(app: FastifyInstance, config: AppConfig): Promise<void> {
  const localLoginEnabled = config.AUTH_MODE !== 'proxy' || config.ALLOW_LOCAL_LOGIN;

  if (localLoginEnabled) {
    app.post('/api/auth/login', async (request, reply) => {
    const { email, password } = (request.body || {}) as { email?: string; password?: string };
    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required.' });
    }

    const pool = getPool();
    const res = await pool.query<{
      id: string;
      password_hash: string | null;
      totp_enabled: boolean;
      is_active: boolean;
    }>(
      `SELECT id, password_hash, totp_enabled, is_active FROM users WHERE LOWER(email) = $1`,
      [email.trim().toLowerCase()]
    );

    if (res.rows.length === 0 || !res.rows[0].is_active || !res.rows[0].password_hash) {
      verifyPassword(password, DUMMY_PASSWORD_HASH);
      return reply.code(401).send({ error: 'Invalid email or password.' });
    }
    const user = res.rows[0];
    if (!verifyPassword(password, user.password_hash!)) {
      return reply.code(401).send({ error: 'Invalid email or password.' });
    }

    if (user.totp_enabled) {
      const challengeRes = await pool.query<{ id: string }>(
        `INSERT INTO auth_challenges (user_id, challenge, challenge_type, expires_at)
         VALUES ($1, 'totp', 'totp_login', NOW() + INTERVAL '5 minutes')
         RETURNING id`,
        [user.id]
      );
      return { requires2fa: true, challengeId: challengeRes.rows[0].id };
    }

    await issueSessionCookie(user.id, reply, config);
    await recordAudit(user.id, 'auth.login', 'user', user.id, null, { method: 'password' });
    return { authenticated: true };
  });

  app.post('/api/auth/2fa/verify', async (request, reply) => {
    const { challengeId, code } = (request.body || {}) as { challengeId?: string; code?: string };
    if (!challengeId || !code) {
      return reply.code(400).send({ error: 'Challenge ID and 6-digit code are required.' });
    }

    const pool = getPool();
    const chRes = await pool.query<{ id: string; user_id: string }>(
      `SELECT id, user_id FROM auth_challenges
       WHERE id = $1 AND challenge_type = 'totp_login' AND expires_at > NOW()`,
      [challengeId]
    );
    if (chRes.rows.length === 0) {
      return reply.code(401).send({ error: '2FA challenge expired. Please sign in again.' });
    }

    const userRes = await pool.query<{ totp_secret: string | null }>(
      'SELECT totp_secret FROM users WHERE id = $1',
      [chRes.rows[0].user_id]
    );
    const storedSecret = userRes.rows[0]?.totp_secret;
    const secret = storedSecret ? decryptTotpSecret(storedSecret, config.TOTP_ENCRYPTION_KEY) : null;
    if (!secret || !verifyTotpCode(secret, code)) {
      const upd = await pool.query<{ attempts: number }>(
        `UPDATE auth_challenges SET attempts = attempts + 1 WHERE id = $1 RETURNING attempts`,
        [challengeId]
      );
      if ((upd.rows[0]?.attempts ?? 0) >= 5) {
        await pool.query('DELETE FROM auth_challenges WHERE id = $1', [challengeId]);
        return reply.code(401).send({ error: 'Too many invalid 2FA attempts. Please sign in again.' });
      }
      return reply.code(401).send({ error: 'Invalid 2FA verification code.' });
    }

    await pool.query('DELETE FROM auth_challenges WHERE id = $1', [challengeId]);
    await issueSessionCookie(chRes.rows[0].user_id, reply, config);
    await recordAudit(chRes.rows[0].user_id, 'auth.login', 'user', chRes.rows[0].user_id, null, {
      method: 'password+2fa'
    });
    return { authenticated: true };
  });
  } // end if (localLoginEnabled) for password/2fa login

  app.post('/api/auth/logout', async (request, reply) => {
    const cookies = parseCookies(request.headers.cookie);
    const token = cookies['dt_session'];
    if (token) {
      const pool = getPool();
      await pool.query('DELETE FROM auth_sessions WHERE token_hash = $1', [hashSessionToken(token)]);
    }
    reply.header('Set-Cookie', 'dt_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
    return { loggedOut: true };
  });

  app.get('/api/auth/security', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const pool = getPool();
    const uRes = await pool.query<{ totp_enabled: boolean }>(
      'SELECT totp_enabled FROM users WHERE id = $1',
      [request.currentUser!.id]
    );
    const pkRes = await pool.query<{ id: string; label: string; created_at: string }>(
      'SELECT id, label, created_at FROM webauthn_credentials WHERE user_id = $1 ORDER BY created_at DESC',
      [request.currentUser!.id]
    );
    return {
      totpEnabled: uRes.rows[0]?.totp_enabled ?? false,
      passkeys: pkRes.rows
    };
  });

  app.patch('/api/auth/profile', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { displayName, email } = (request.body || {}) as { displayName?: string; email?: string };
    const cleanName = displayName?.trim();
    const cleanEmail = email?.trim().toLowerCase();
    if (!cleanName || cleanName.length < 2) {
      return reply.code(400).send({ error: 'Display name must be at least 2 characters.' });
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return reply.code(400).send({ error: 'Please enter a valid email address.' });
    }

    const pool = getPool();
    try {
      await pool.query(
        `UPDATE users SET display_name = $1, email = $2, updated_at = NOW() WHERE id = $3`,
        [cleanName, cleanEmail, request.currentUser!.id]
      );
      await recordAudit(request.currentUser!.id, 'auth.profile_update', 'user', request.currentUser!.id, null, {
        displayName: cleanName,
        email: cleanEmail
      });
      return { updated: true, displayName: cleanName, email: cleanEmail };
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        return reply.code(409).send({ error: 'That email address is already in use.' });
      }
      throw err;
    }
  });

  app.post('/api/auth/change-password', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { currentPassword, newPassword } = (request.body || {}) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const reauth = await verifyCurrentPassword(request.currentUser!.id, currentPassword);
    if (!reauth.ok) {
      return reply.code(reauth.status).send({ error: reauth.error });
    }
    if (!newPassword || newPassword.length < 12) {
      return reply.code(400).send({ error: 'New password must be at least 12 characters.' });
    }
    const pool = getPool();
    await pool.query(
      'UPDATE users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE id = $2',
      [hashPassword(newPassword), request.currentUser!.id]
    );
    await revokeAllSessionsAndRotate(request.currentUser!.id, reply, config);
    await recordAudit(request.currentUser!.id, 'auth.password_change', 'user', request.currentUser!.id, null, {});
    return { updated: true };
  });

  app.post('/api/auth/2fa/setup', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { currentPassword } = (request.body || {}) as { currentPassword?: string };
    const reauth = await verifyCurrentPassword(request.currentUser!.id, currentPassword);
    if (!reauth.ok) {
      return reply.code(reauth.status).send({ error: reauth.error });
    }
    const secret = generateTotpSecret();
    const encrypted = encryptTotpSecret(secret, config.TOTP_ENCRYPTION_KEY);
    const pool = getPool();
    await pool.query('UPDATE users SET totp_secret = $1, totp_enabled = FALSE WHERE id = $2', [
      encrypted,
      request.currentUser!.id
    ]);
    const otpauthUri = buildTotpUri(request.currentUser!.email, 'DT Competency Platform', secret);
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, { width: 220, margin: 2 });
    return {
      secret,
      otpauthUri,
      qrDataUrl
    };
  });

  app.post('/api/auth/2fa/enable', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { code } = (request.body || {}) as { code?: string };
    if (!code) return reply.code(400).send({ error: 'Verification code is required.' });
    const pool = getPool();
    const res = await pool.query<{ totp_secret: string | null }>(
      'SELECT totp_secret FROM users WHERE id = $1',
      [request.currentUser!.id]
    );
    const storedSecret = res.rows[0]?.totp_secret;
    const secret = storedSecret ? decryptTotpSecret(storedSecret, config.TOTP_ENCRYPTION_KEY) : null;
    if (!secret || !verifyTotpCode(secret, code)) {
      return reply.code(400).send({ error: 'Invalid 6-digit code. Please check your authenticator app.' });
    }
    await pool.query('UPDATE users SET totp_enabled = TRUE WHERE id = $1', [request.currentUser!.id]);
    await revokeAllSessionsAndRotate(request.currentUser!.id, reply, config);
    await recordAudit(request.currentUser!.id, 'auth.2fa.enable', 'user', request.currentUser!.id, null, {});
    return { totpEnabled: true };
  });

  app.post('/api/auth/2fa/disable', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { currentPassword } = (request.body || {}) as { currentPassword?: string };
    const reauth = await verifyCurrentPassword(request.currentUser!.id, currentPassword);
    if (!reauth.ok) {
      return reply.code(reauth.status).send({ error: reauth.error });
    }
    const pool = getPool();
    await pool.query('UPDATE users SET totp_enabled = FALSE, totp_secret = NULL WHERE id = $1', [
      request.currentUser!.id
    ]);
    await revokeAllSessionsAndRotate(request.currentUser!.id, reply, config);
    await recordAudit(request.currentUser!.id, 'auth.2fa.disable', 'user', request.currentUser!.id, null, {});
    return { totpEnabled: false };
  });

  // WebAuthn Passkey Registration
  app.post('/api/auth/passkey/register-options', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { currentPassword } = (request.body || {}) as { currentPassword?: string };
    const reauth = await verifyCurrentPassword(request.currentUser!.id, currentPassword);
    if (!reauth.ok) {
      return reply.code(reauth.status).send({ error: reauth.error });
    }
    const user = request.currentUser!;
    const { rpName, rpID } = getRpInfo(request, config);
    const pool = getPool();

    const existing = await pool.query<{ credential_id: string }>(
      'SELECT credential_id FROM webauthn_credentials WHERE user_id = $1',
      [user.id]
    );

    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: user.email,
      userDisplayName: user.displayName,
      attestationType: 'none',
      excludeCredentials: existing.rows.map((r) => ({ id: r.credential_id })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred'
      }
    });

    await pool.query(
      `INSERT INTO auth_challenges (user_id, challenge, challenge_type, expires_at)
       VALUES ($1, $2, 'webauthn_reg', NOW() + INTERVAL '5 minutes')`,
      [user.id, options.challenge]
    );

    return options;
  });

  app.post('/api/auth/passkey/register-verify', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const user = request.currentUser!;
    const { response, label = 'Passkey' } = (request.body || {}) as { response?: any; label?: string };
    const { rpID, origin } = getRpInfo(request, config);
    const pool = getPool();

    const chRes = await pool.query<{ id: string; challenge: string }>(
      `SELECT id, challenge FROM auth_challenges
       WHERE user_id = $1 AND challenge_type = 'webauthn_reg' AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [user.id]
    );
    if (chRes.rows.length === 0) {
      return reply.code(400).send({ error: 'Passkey registration challenge expired.' });
    }

    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: chRes.rows[0].challenge,
      expectedOrigin: origin,
      expectedRPID: rpID
    });

    if (!verification.verified || !verification.registrationInfo) {
      return reply.code(400).send({ error: 'Passkey registration verification failed.' });
    }

    const { credential } = verification.registrationInfo;
    await pool.query(
      `INSERT INTO webauthn_credentials (user_id, credential_id, public_key, counter, transports_json, label)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        user.id,
        credential.id,
        Buffer.from(credential.publicKey),
        credential.counter,
        JSON.stringify(credential.transports || []),
        label
      ]
    );
    await pool.query('DELETE FROM auth_challenges WHERE id = $1', [chRes.rows[0].id]);
    await recordAudit(user.id, 'auth.passkey.register', 'user', user.id, null, { label });
    return { verified: true };
  });

  app.delete('/api/auth/passkey/:id', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { id } = request.params as { id: string };
    const bodyPw = (request.body as { currentPassword?: string } | undefined)?.currentPassword;
    const headerPw = request.headers['x-current-password'] as string | undefined;
    const reauth = await verifyCurrentPassword(request.currentUser!.id, bodyPw ?? headerPw);
    if (!reauth.ok) {
      return reply.code(reauth.status).send({ error: reauth.error });
    }
    const pool = getPool();
    await pool.query('DELETE FROM webauthn_credentials WHERE id = $1 AND user_id = $2', [
      id,
      request.currentUser!.id
    ]);
    return { deleted: true };
  });

  // WebAuthn Passkey Sign-In
  if (localLoginEnabled) {
    app.post('/api/auth/passkey/login-options', async (request, reply) => {
    const { email } = (request.body || {}) as { email?: string };
    const { rpID } = getRpInfo(request, config);
    const pool = getPool();

    let allowCredentials: { id: string }[] | undefined;
    let userId: string | null = null;

    if (email && email.trim()) {
      const uRes = await pool.query<{ id: string }>(
        'SELECT id FROM users WHERE LOWER(email) = $1 AND is_active = TRUE',
        [email.trim().toLowerCase()]
      );
      if (uRes.rows.length > 0) {
        userId = uRes.rows[0].id;
        const creds = await pool.query<{ credential_id: string }>(
          'SELECT credential_id FROM webauthn_credentials WHERE user_id = $1',
          [userId]
        );
        allowCredentials = creds.rows.map((c) => ({ id: c.credential_id }));
      }
    }

    const options = await generateAuthenticationOptions({
      rpID,
      userVerification: 'preferred',
      allowCredentials
    });

    const chRes = await pool.query<{ id: string }>(
      `INSERT INTO auth_challenges (user_id, challenge, challenge_type, expires_at)
       VALUES ($1, $2, 'webauthn_auth', NOW() + INTERVAL '5 minutes')
       RETURNING id`,
      [userId, options.challenge]
    );

    return { ...options, challengeId: chRes.rows[0].id };
  });

  app.post('/api/auth/passkey/login-verify', async (request, reply) => {
    const { challengeId, response } = (request.body || {}) as { challengeId?: string; response?: any };
    if (!challengeId || !response) {
      return reply.code(400).send({ error: 'Challenge and credential response are required.' });
    }
    const { rpID, origin } = getRpInfo(request, config);
    const pool = getPool();

    const chRes = await pool.query<{ id: string; challenge: string }>(
      `SELECT id, challenge FROM auth_challenges
       WHERE id = $1 AND challenge_type = 'webauthn_auth' AND expires_at > NOW()`,
      [challengeId]
    );
    if (chRes.rows.length === 0) {
      return reply.code(401).send({ error: 'Passkey challenge expired.' });
    }

    const credRes = await pool.query<{
      id: string;
      user_id: string;
      credential_id: string;
      public_key: Buffer;
      counter: string;
      transports_json: string[];
    }>('SELECT * FROM webauthn_credentials WHERE credential_id = $1', [response.id]);

    if (credRes.rows.length === 0) {
      return reply.code(401).send({ error: 'Passkey not recognised.' });
    }
    const cred = credRes.rows[0];

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: chRes.rows[0].challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: cred.credential_id,
        publicKey: new Uint8Array(cred.public_key),
        counter: Number(cred.counter),
        transports: cred.transports_json as any
      }
    });

    if (!verification.verified) {
      return reply.code(401).send({ error: 'Passkey verification failed.' });
    }

    await pool.query('UPDATE webauthn_credentials SET counter = $1 WHERE id = $2', [
      verification.authenticationInfo.newCounter,
      cred.id
    ]);
    await pool.query('DELETE FROM auth_challenges WHERE id = $1', [challengeId]);

    await issueSessionCookie(cred.user_id, reply, config);
    await recordAudit(cred.user_id, 'auth.login', 'user', cred.user_id, null, { method: 'passkey' });
    return { authenticated: true };
  });
  }
}
