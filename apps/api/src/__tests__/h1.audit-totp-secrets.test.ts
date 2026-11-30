import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { recordAudit } from '../audit.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('H1: Audit log redaction and TOTP secret encryption at rest', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    const pool = getPool();
    await pool.query('DELETE FROM audit_logs');
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
    process.env.TOTP_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('recursively redacts secret keys in recordAudit', async () => {
    await recordAudit(
      null,
      'test.redact',
      'user',
      '00000000-0000-0000-0000-000000000001',
      {
        password_hash: 'hash_val',
        nested: { totp_secret: 'JBSWY3DPEHPK3PXP', public_key: 'pk_val' }
      },
      {
        password: 'PlainPassword123!',
        token: 'tok_123',
        secret: 'sec_123'
      }
    );

    const pool = getPool();
    const res = await pool.query<{ before_json: unknown; after_json: unknown }>(
      `SELECT before_json, after_json FROM audit_logs WHERE action = 'test.redact'`
    );
    const serialized = JSON.stringify(res.rows[0]);
    expect(serialized).not.toContain('hash_val');
    expect(serialized).not.toContain('JBSWY3DPEHPK3PXP');
    expect(serialized).not.toContain('pk_val');
    expect(serialized).not.toContain('PlainPassword123!');
    expect(serialized).not.toContain('tok_123');
    expect(serialized).not.toContain('sec_123');
    expect(serialized).toContain('[REDACTED]');
  });

  it('does not log password, password_hash, or totp_secret on user create or update', async () => {
    await createTestUser({
      email: 'admin.h1@company.local',
      displayName: 'Admin H1',
      password: 'AdminPassword123!',
      accessRoles: ['admin']
    });

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.h1@company.local', password: 'AdminPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const createRes = await app.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: { cookie },
      payload: {
        email: 'target.h1@company.local',
        displayName: 'Target H1',
        password: 'SuperSecretUserPass99!',
        accessRoles: ['staff']
      }
    });
    expect(createRes.statusCode).toBe(201);
    const targetId = createRes.json().id;

    const updateRes = await app.inject({
      method: 'PATCH',
      url: `/api/admin/users/${targetId}`,
      headers: { cookie },
      payload: {
        displayName: 'Target H1 Updated',
        password: 'AnotherSecretPass88!'
      }
    });
    expect(updateRes.statusCode).toBe(200);

    const pool = getPool();
    const auditRes = await pool.query<{ before_json: unknown; after_json: unknown }>(
      `SELECT before_json, after_json FROM audit_logs WHERE entity_id = $1`,
      [targetId]
    );
    const serialized = JSON.stringify(auditRes.rows);
    expect(serialized).not.toContain('SuperSecretUserPass99!');
    expect(serialized).not.toContain('AnotherSecretPass88!');
    expect(serialized).not.toContain('password_hash');
    expect(serialized).not.toContain('totp_secret');
    await app.close();
  });

  it('encrypts totp_secret at rest with AES-256-GCM and still verifies TOTP codes', async () => {
    await createTestUser({
      email: 'totp.h1@company.local',
      displayName: 'TOTP H1',
      password: 'TotpPassword123!',
      accessRoles: ['staff']
    });

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'totp.h1@company.local', password: 'TotpPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const setupRes = await app.inject({
      method: 'POST',
      url: '/api/auth/2fa/setup',
      headers: { cookie },
      payload: { currentPassword: 'TotpPassword123!' }
    });
    expect(setupRes.statusCode).toBe(200);
    const { secret } = setupRes.json() as { secret: string };

    const pool = getPool();
    const row = await pool.query<{ totp_secret: string }>(
      `SELECT totp_secret FROM users WHERE email = 'totp.h1@company.local'`
    );
    expect(row.rows[0].totp_secret).not.toBe(secret);
    expect(row.rows[0].totp_secret.startsWith('enc:v1:')).toBe(true);

    const { generateTotpCode } = await import('../services/authCrypto.js');
    const code = generateTotpCode(secret, Math.floor(Date.now() / 1000 / 30));
    const enableRes = await app.inject({
      method: 'POST',
      url: '/api/auth/2fa/enable',
      headers: { cookie },
      payload: { code }
    });
    expect(enableRes.statusCode).toBe(200);
    await app.close();
  });

  it('fails at startup with a clear error when NODE_ENV=production and TOTP_ENCRYPTION_KEY is missing', async () => {
    const { loadConfig } = await import('../config.js');
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/TOTP_ENCRYPTION_KEY/);
  });
});
