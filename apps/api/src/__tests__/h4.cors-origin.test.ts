import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { setupTestDb, resetTestUsersAndData } from './helpers/testDb.js';

describe('H4: Strict CORS origin allowlist', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
    delete process.env.CORS_ALLOWED_ORIGINS;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('does not reflect arbitrary Origin headers when CORS_ALLOWED_ORIGINS is unset', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://evil.attacker.example' }
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    await app.close();
  });

  it('allows only configured origins from CORS_ALLOWED_ORIGINS', async () => {
    process.env.CORS_ALLOWED_ORIGINS = 'https://app.company.local, https://admin.company.local';
    const app = await buildApp();

    const allowedRes = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://app.company.local' }
    });
    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://app.company.local');
    expect(allowedRes.headers['access-control-allow-credentials']).toBe('true');

    const blockedRes = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://evil.attacker.example' }
    });
    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();

    await app.close();
  });
});
