import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('C4: Proxy mode secret verification and local login gating', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    process.env.NODE_ENV = 'test';
    delete process.env.AUTH_MODE;
    delete process.env.TRUSTED_PROXY_SECRET;
    delete process.env.ALLOW_LOCAL_LOGIN;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('refuses to start in proxy mode without TRUSTED_PROXY_SECRET of at least 32 characters', async () => {
    process.env.AUTH_MODE = 'proxy';
    await expect(buildApp()).rejects.toThrow();

    process.env.TRUSTED_PROXY_SECRET = 'short-secret';
    await expect(buildApp()).rejects.toThrow();
  });

  it('rejects x-auth-email without valid TRUSTED_PROXY_SECRET and accepts with valid secret', async () => {
    await createTestUser({
      email: 'proxy.user@company.local',
      displayName: 'Proxy User',
      accessRoles: ['staff']
    });

    process.env.AUTH_MODE = 'proxy';
    process.env.TRUSTED_PROXY_SECRET = 'super-secret-proxy-token-32-chars!!';
    const app = await buildApp();

    const noSecretRes = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { 'x-auth-email': 'proxy.user@company.local' }
    });
    expect(noSecretRes.statusCode).toBe(401);

    const wrongSecretRes = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: {
        'x-auth-email': 'proxy.user@company.local',
        'x-auth-proxy-secret': 'wrong-secret-proxy-token-32-chars!'
      }
    });
    expect(wrongSecretRes.statusCode).toBe(401);

    const validRes = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: {
        'x-auth-email': 'proxy.user@company.local',
        'x-auth-proxy-secret': 'super-secret-proxy-token-32-chars!!'
      }
    });
    expect(validRes.statusCode).toBe(200);
    expect(validRes.json().user.email).toBe('proxy.user@company.local');
    await app.close();
  });

  it('disables password, TOTP, and passkey login routes in proxy mode unless ALLOW_LOCAL_LOGIN=true', async () => {
    await createTestUser({
      email: 'local.user@company.local',
      displayName: 'Local User',
      password: 'LocalPassword123!',
      accessRoles: ['staff']
    });

    process.env.AUTH_MODE = 'proxy';
    process.env.TRUSTED_PROXY_SECRET = 'super-secret-proxy-token-32-chars!!';
    const app = await buildApp();

    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'local.user@company.local', password: 'LocalPassword123!' }
    });
    expect([403, 404]).toContain(loginRes.statusCode);

    const totpRes = await app.inject({
      method: 'POST',
      url: '/api/auth/2fa/verify',
      payload: { challengeId: '00000000-0000-0000-0000-000000000000', code: '123456' }
    });
    expect([403, 404]).toContain(totpRes.statusCode);

    const passkeyRes = await app.inject({
      method: 'POST',
      url: '/api/auth/passkey/login-options',
      payload: { email: 'local.user@company.local' }
    });
    expect([403, 404]).toContain(passkeyRes.statusCode);
    await app.close();

    // With ALLOW_LOCAL_LOGIN=true, login works
    process.env.ALLOW_LOCAL_LOGIN = 'true';
    const app2 = await buildApp();
    const allowedLogin = await app2.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'local.user@company.local', password: 'LocalPassword123!' }
    });
    expect(allowedLogin.statusCode).toBe(200);
    await app2.close();
  });
});
