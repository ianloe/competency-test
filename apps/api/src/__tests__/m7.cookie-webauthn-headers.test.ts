import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M7: Session cookie, WebAuthn RP, and HTTP security header hardening', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
    delete process.env.COOKIE_SECURE;
    delete process.env.WEBAUTHN_RP_ID;
    delete process.env.WEBAUTHN_ORIGIN;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('sets CSP, Permissions-Policy, and Cache-Control: no-store on API responses', async () => {
    const app = await buildApp();
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.headers['permissions-policy']).toContain('camera=()');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    await app.close();
  });

  it('sets Secure cookie attribute when COOKIE_SECURE=true and HSTS over HTTPS', async () => {
    await createTestUser({
      email: 'user.m7@company.local',
      displayName: 'User M7',
      password: 'Password123456!',
      accessRoles: ['staff']
    });
    process.env.COOKIE_SECURE = 'true';
    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'user.m7@company.local', password: 'Password123456!' }
    });
    expect(loginRes.statusCode).toBe(200);
    const setCookie = loginRes.headers['set-cookie'] as string;
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Secure');
    expect(loginRes.headers['strict-transport-security']).toContain('max-age=31536000');
    await app.close();
  });

  it('uses configured WEBAUTHN_RP_ID instead of spoofed Host header', async () => {
    process.env.WEBAUTHN_RP_ID = 'competency.company.local';
    process.env.WEBAUTHN_ORIGIN = 'https://competency.company.local';
    const app = await buildApp();
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/passkey/login-options',
      headers: { host: 'evil.attacker.example' },
      payload: {}
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().rpId).toBe('competency.company.local');
    await app.close();
  });
});
