import crypto from 'node:crypto';
import type { FastifyRequest, FastifyReply } from 'fastify';
import type { AccessRole } from '@competency/shared';
import { getPool } from './db/pool.js';
import { hashSessionToken, parseCookies } from './services/authCrypto.js';
import type { AppConfig } from './config.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  departmentFunction: string;
  primaryRoleId: string | null;
  secondaryRoleId: string | null;
  accessRoles: AccessRole[];
  mustChangePassword: boolean;
}

declare module 'fastify' {
  interface FastifyRequest {
    currentUser?: AuthenticatedUser;
  }
}

export async function attachUser(request: FastifyRequest, config: AppConfig): Promise<void> {
  const pool = getPool();
  const cookies = parseCookies(request.headers.cookie);
  const sessionToken = cookies['dt_session'];

  let userId: string | undefined;
  let email: string | undefined;

  // 1. Cookie session authentication (primary for browser users)
  if (sessionToken) {
    const tokenHash = hashSessionToken(sessionToken);
    const sessRes = await pool.query<{ user_id: string }>(
      `SELECT user_id FROM auth_sessions WHERE token_hash = $1 AND expires_at > NOW()`,
      [tokenHash]
    );
    if (sessRes.rows.length > 0) {
      userId = sessRes.rows[0].user_id;
    }
  }

  // 2. Explicit dev header (only when AUTH_MODE=dev, never in password or proxy mode)
  if (!userId && config.AUTH_MODE === 'dev') {
    const headerEmail = request.headers['x-dev-user-email'];
    if (typeof headerEmail === 'string' && headerEmail.trim()) {
      email = headerEmail.trim().toLowerCase();
    }
  } else if (!userId && config.AUTH_MODE === 'proxy') {
    const secretHeader = config.TRUSTED_PROXY_SECRET_HEADER.toLowerCase();
    const providedSecret = request.headers[secretHeader];
    const expectedSecret = config.TRUSTED_PROXY_SECRET;
    if (typeof providedSecret === 'string' && expectedSecret) {
      const providedBuf = Buffer.from(providedSecret, 'utf8');
      const expectedBuf = Buffer.from(expectedSecret, 'utf8');
      if (providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf)) {
        const emailHeader = config.TRUSTED_PROXY_EMAIL_HEADER.toLowerCase();
        const raw = request.headers[emailHeader];
        if (typeof raw === 'string' && raw.trim()) {
          email = raw.trim().toLowerCase();
        }
      }
    }
  }

  if (!userId && !email) return;

  const userRes = await pool.query<{
    id: string;
    email: string;
    display_name: string;
    department_function: string;
    primary_role_id: string | null;
    secondary_role_id: string | null;
    must_change_password: boolean;
  }>(
    userId
      ? `SELECT id, email, display_name, department_function, primary_role_id, secondary_role_id, must_change_password
         FROM users WHERE id = $1 AND is_active = TRUE`
      : `SELECT id, email, display_name, department_function, primary_role_id, secondary_role_id, must_change_password
         FROM users WHERE LOWER(email) = $1 AND is_active = TRUE`,
    [userId || email]
  );

  if (userRes.rows.length === 0) return;

  const row = userRes.rows[0];
  const rolesRes = await pool.query<{ access_role: AccessRole }>(
    'SELECT access_role FROM user_access_roles WHERE user_id = $1',
    [row.id]
  );

  request.currentUser = {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    departmentFunction: row.department_function,
    primaryRoleId: row.primary_role_id,
    secondaryRoleId: row.secondary_role_id,
    accessRoles: rolesRes.rows.map((r) => r.access_role),
    mustChangePassword: row.must_change_password
  };
}

export function requireAuth(request: FastifyRequest, reply: FastifyReply): boolean {
  if (!request.currentUser) {
    reply.code(401).send({ error: 'Authentication required.' });
    return false;
  }
  return true;
}

export function requireAnyRole(
  allowed: AccessRole[],
  request: FastifyRequest,
  reply: FastifyReply
): boolean {
  if (!requireAuth(request, reply)) return false;
  const hasRole = request.currentUser!.accessRoles.some((r) => allowed.includes(r));
  if (!hasRole) {
    reply.code(403).send({ error: 'You do not have permission to perform this action.' });
    return false;
  }
  return true;
}
