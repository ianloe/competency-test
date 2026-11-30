import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { verifyPassword } from '../services/authCrypto.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('C2: Demo accounts, bootstrap admin, and must_change_password', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    delete process.env.SEED_DEMO_DATA;
    delete process.env.SEED_DEMO_PASSWORD;
    delete process.env.BOOTSTRAP_ADMIN_EMAIL;
    delete process.env.BOOTSTRAP_ADMIN_PASSWORD;
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('does not seed @example.org demo users when SEED_DEMO_DATA is not true', async () => {
    await runSeed();
    const pool = getPool();
    const usersRes = await pool.query(`SELECT email FROM users WHERE email LIKE '%@example.org'`);
    expect(usersRes.rows.length).toBe(0);
  });

  it('does not seed demo users in production even if SEED_DEMO_DATA=true', async () => {
    process.env.NODE_ENV = 'production';
    process.env.TOTP_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef';
    process.env.SEED_DEMO_DATA = 'true';
    process.env.SEED_DEMO_PASSWORD = 'DemoOnlyPassword123!';
    await runSeed();
    const pool = getPool();
    const usersRes = await pool.query(`SELECT email FROM users WHERE email LIKE '%@example.org'`);
    expect(usersRes.rows.length).toBe(0);
  });

  it('seeds demo users using SEED_DEMO_PASSWORD (never Password123!) when SEED_DEMO_DATA=true in non-production', async () => {
    process.env.NODE_ENV = 'development';
    process.env.SEED_DEMO_DATA = 'true';
    process.env.SEED_DEMO_PASSWORD = 'CustomDemoPassword99!';
    await runSeed();

    const pool = getPool();
    const res = await pool.query<{ email: string; password_hash: string | null }>(
      `SELECT email, password_hash FROM users WHERE email = 'mei.ling@example.org'`
    );
    expect(res.rows.length).toBe(1);
    expect(res.rows[0].password_hash).toBeTruthy();
    expect(verifyPassword('CustomDemoPassword99!', res.rows[0].password_hash!)).toBe(true);
    expect(verifyPassword('Password123!', res.rows[0].password_hash!)).toBe(false);
  });

  it('bootstraps an admin with must_change_password=true and blocks API routes until password is changed', async () => {
    process.env.BOOTSTRAP_ADMIN_EMAIL = 'boot.admin@company.local';
    process.env.BOOTSTRAP_ADMIN_PASSWORD = 'BootstrapAdminPass123!';

    const app = await buildApp();

    // Sign in as bootstrap admin
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'boot.admin@company.local', password: 'BootstrapAdminPass123!' }
    });
    expect(loginRes.statusCode).toBe(200);
    const cookie = loginRes.headers['set-cookie'] as string;
    expect(cookie).toBeTruthy();

    // Other API routes must be blocked with 403 until password is changed
    const blockedRes = await app.inject({
      method: 'GET',
      url: '/api/admin/users',
      headers: { cookie }
    });
    expect(blockedRes.statusCode).toBe(403);

    // Change password
    const changeRes = await app.inject({
      method: 'POST',
      url: '/api/auth/change-password',
      headers: { cookie },
      payload: {
        currentPassword: 'BootstrapAdminPass123!',
        newPassword: 'NewSecureAdminPass456!'
      }
    });
    expect(changeRes.statusCode).toBe(200);
    const activeCookie = (changeRes.headers['set-cookie'] as string) || cookie;

    // Now /api/admin/users should succeed
    const okRes = await app.inject({
      method: 'GET',
      url: '/api/admin/users',
      headers: { cookie: activeCookie }
    });
    expect(okRes.statusCode).toBe(200);
    await app.close();
  });

  it('requires a temporary password in password mode and allows NULL password_hash in proxy mode for admin-created users', async () => {
    const adminEmail = 'admin.c2@company.local';
    await createTestUser({
      email: adminEmail,
      displayName: 'Admin C2',
      password: 'AdminPassword123!',
      accessRoles: ['admin']
    });

    // Password mode
    process.env.AUTH_MODE = 'password';
    const pwApp = await buildApp();
    const loginRes = await pwApp.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: adminEmail, password: 'AdminPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const noPwRes = await pwApp.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: { cookie },
      payload: { email: 'staff1@company.local', displayName: 'Staff One', accessRoles: ['staff'] }
    });
    expect(noPwRes.statusCode).toBe(400);

    const withPwRes = await pwApp.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: { cookie },
      payload: {
        email: 'staff1@company.local',
        displayName: 'Staff One',
        password: 'TempPassword123!',
        accessRoles: ['staff']
      }
    });
    expect(withPwRes.statusCode).toBe(201);
    const pool = getPool();
    const staffRow = await pool.query<{ must_change_password: boolean }>(
      `SELECT must_change_password FROM users WHERE email = 'staff1@company.local'`
    );
    expect(staffRow.rows[0].must_change_password).toBe(true);
    await pwApp.close();

    // Proxy mode
    process.env.AUTH_MODE = 'proxy';
    process.env.TRUSTED_PROXY_SECRET = 'a'.repeat(32);
    const proxyApp = await buildApp();
    const proxyCreateRes = await proxyApp.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: {
        'x-auth-email': adminEmail,
        'x-auth-proxy-secret': 'a'.repeat(32)
      },
      payload: { email: 'staff2@company.local', displayName: 'Staff Two', accessRoles: ['staff'] }
    });
    expect(proxyCreateRes.statusCode).toBe(201);
    const staff2Row = await pool.query<{ password_hash: string | null; must_change_password: boolean }>(
      `SELECT password_hash, must_change_password FROM users WHERE email = 'staff2@company.local'`
    );
    expect(staff2Row.rows[0].password_hash).toBeNull();
    expect(staff2Row.rows[0].must_change_password).toBe(false);
    await proxyApp.close();
  });

  it('disables @example.org accounts when running seed in production', async () => {
    await createTestUser({
      email: 'legacy.demo@example.org',
      displayName: 'Legacy Demo',
      password: 'OldPassword123!',
      accessRoles: ['admin']
    });

    process.env.NODE_ENV = 'production';
    process.env.TOTP_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef';
    await runSeed();

    const pool = getPool();
    const res = await pool.query<{ is_active: boolean; password_hash: string | null }>(
      `SELECT is_active, password_hash FROM users WHERE email = 'legacy.demo@example.org'`
    );
    expect(res.rows[0].is_active).toBe(false);
    expect(res.rows[0].password_hash).toBeNull();
  });
});
