import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { encryptTotpSecret, generateTotpSecret } from '../services/authCrypto.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('H3: Rate limit URL encoding normalisation and TOTP attempt limit', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
    process.env.TOTP_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('prevents rate-limit bypass via URL encoding on heavy/auth endpoints', async () => {
    const app = await buildApp();

    // Send 30 requests to /api/ai/status (or any /api/ai/* path) using URL-encoded /api/%61i/...
    let got429 = false;
    for (let i = 0; i < 35; i++) {
      const res = await app.inject({
        method: 'GET',
        url: i % 2 === 0 ? '/api/ai/test' : '/api/%61i/test'
      });
      if (res.statusCode === 429) {
        got429 = true;
        break;
      }
    }
    expect(got429).toBe(true);
    await app.close();
  });

  it('invalidates TOTP challenge after 5 failed verification attempts', async () => {
    const userId = await createTestUser({
      email: 'totp.h3@company.local',
      displayName: 'TOTP H3',
      password: 'TotpPassword123!',
      accessRoles: ['staff']
    });
    const secret = generateTotpSecret();
    const pool = getPool();
    await pool.query(
      `UPDATE users SET totp_enabled = TRUE, totp_secret = $1 WHERE id = $2`,
      [encryptTotpSecret(secret, process.env.TOTP_ENCRYPTION_KEY), userId]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'totp.h3@company.local', password: 'TotpPassword123!' }
    });
    expect(loginRes.statusCode).toBe(200);
    const { challengeId } = loginRes.json() as { challengeId: string };

    // 5 wrong attempts
    for (let i = 0; i < 5; i++) {
      const res = await app.inject({
        method: 'POST',
        url: '/api/auth/2fa/verify',
        payload: { challengeId, code: '000000' }
      });
      expect([401, 429]).toContain(res.statusCode);
    }

    // Challenge must now be deleted / locked out even if valid code is supplied
    const { generateTotpCode } = await import('../services/authCrypto.js');
    const validCode = generateTotpCode(secret, Math.floor(Date.now() / 1000 / 30));
    const afterLockRes = await app.inject({
      method: 'POST',
      url: '/api/auth/2fa/verify',
      payload: { challengeId, code: validCode }
    });
    expect(afterLockRes.statusCode).toBe(401);

    await app.close();
  });
});
