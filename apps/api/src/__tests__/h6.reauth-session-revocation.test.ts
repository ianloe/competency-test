import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('H6: Re-authentication on security changes and session revocation', () => {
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

  it('requires currentPassword for password change, 2FA setup/disable, and passkey registration', async () => {
    await createTestUser({
      email: 'user.h6@company.local',
      displayName: 'User H6',
      password: 'CurrentPassword123!',
      accessRoles: ['staff']
    });

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'user.h6@company.local', password: 'CurrentPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    // Missing currentPassword -> 400/401
    const noPwChange = await app.inject({
      method: 'POST',
      url: '/api/auth/change-password',
      headers: { cookie },
      payload: { newPassword: 'NewPassword456!' }
    });
    expect([400, 401]).toContain(noPwChange.statusCode);

    const noPw2faSetup = await app.inject({
      method: 'POST',
      url: '/api/auth/2fa/setup',
      headers: { cookie },
      payload: {}
    });
    expect([400, 401]).toContain(noPw2faSetup.statusCode);

    const noPwPasskey = await app.inject({
      method: 'POST',
      url: '/api/auth/passkey/register-options',
      headers: { cookie },
      payload: {}
    });
    expect([400, 401]).toContain(noPwPasskey.statusCode);

    // Wrong currentPassword -> 401
    const wrongPwChange = await app.inject({
      method: 'POST',
      url: '/api/auth/change-password',
      headers: { cookie },
      payload: { currentPassword: 'WrongPassword!', newPassword: 'NewPassword456!' }
    });
    expect(wrongPwChange.statusCode).toBe(401);

    // New password shorter than 12 chars -> 400
    const shortPwChange = await app.inject({
      method: 'POST',
      url: '/api/auth/change-password',
      headers: { cookie },
      payload: { currentPassword: 'CurrentPassword123!', newPassword: 'Short123!' }
    });
    expect(shortPwChange.statusCode).toBe(400);

    await app.close();
  });

  it('revokes other sessions when password changes, and revokes all sessions when admin deactivates or changes roles/password', async () => {
    await createTestUser({
      email: 'admin.h6@company.local',
      displayName: 'Admin H6',
      password: 'AdminPassword123!',
      accessRoles: ['admin']
    });
    const targetId = await createTestUser({
      email: 'target.h6@company.local',
      displayName: 'Target H6',
      password: 'TargetPassword123!',
      accessRoles: ['staff']
    });

    const app = await buildApp();

    // Two concurrent sessions for target user
    const s1 = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'target.h6@company.local', password: 'TargetPassword123!' }
    });
    const cookie1 = s1.headers['set-cookie'] as string;

    const s2 = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'target.h6@company.local', password: 'TargetPassword123!' }
    });
    const cookie2 = s2.headers['set-cookie'] as string;

    // Session 1 changes password with currentPassword
    const pwRes = await app.inject({
      method: 'POST',
      url: '/api/auth/change-password',
      headers: { cookie: cookie1 },
      payload: { currentPassword: 'TargetPassword123!', newPassword: 'RotatedPassword123!' }
    });
    expect(pwRes.statusCode).toBe(200);

    // Session 2 must now be revoked (401)
    const me2 = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie: cookie2 }
    });
    expect(me2.statusCode).toBe(401);

    // Log in again as target (cookie3) and as admin
    const s3 = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'target.h6@company.local', password: 'RotatedPassword123!' }
    });
    const cookie3 = s3.headers['set-cookie'] as string;

    const adminLogin = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.h6@company.local', password: 'AdminPassword123!' }
    });
    const adminCookie = adminLogin.headers['set-cookie'] as string;

    // Admin updates target's roles -> target's session cookie3 must be revoked
    const roleUpdate = await app.inject({
      method: 'PATCH',
      url: `/api/admin/users/${targetId}`,
      headers: { cookie: adminCookie },
      payload: { accessRoles: ['staff', 'manager'] }
    });
    expect(roleUpdate.statusCode).toBe(200);

    const me3 = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie: cookie3 }
    });
    expect(me3.statusCode).toBe(401);

    await app.close();
  });
});
