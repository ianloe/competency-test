import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('Admin user deletion and inactive user filtering', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('filters inactive users when includeInactive=false and allows deleting another user (but not self)', async () => {
    const adminId = await createTestUser({
      email: 'admin.del@company.local',
      displayName: 'Admin Del',
      password: 'Password123456!',
      accessRoles: ['admin']
    });
    const inactiveId = await createTestUser({
      email: 'inactive.del@company.local',
      displayName: 'Inactive User',
      password: 'Password123456!',
      accessRoles: ['staff']
    });
    const pool = getPool();
    await pool.query('UPDATE users SET is_active = FALSE WHERE id = $1', [inactiveId]);

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.del@company.local', password: 'Password123456!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    // 1. Default includes inactive users
    const allRes = await app.inject({
      method: 'GET',
      url: '/api/admin/users',
      headers: { cookie }
    });
    expect(allRes.statusCode).toBe(200);
    expect(allRes.json().users.length).toBe(2);

    // 2. includeInactive=false hides inactive users
    const activeOnlyRes = await app.inject({
      method: 'GET',
      url: '/api/admin/users?includeInactive=false',
      headers: { cookie }
    });
    expect(activeOnlyRes.statusCode).toBe(200);
    expect(activeOnlyRes.json().users.length).toBe(1);
    expect(activeOnlyRes.json().users[0].id).toBe(adminId);

    // 3. Cannot delete self
    const selfDel = await app.inject({
      method: 'DELETE',
      url: `/api/admin/users/${adminId}`,
      headers: { cookie }
    });
    expect(selfDel.statusCode).toBe(400);

    // 4. Can delete another user
    const delRes = await app.inject({
      method: 'DELETE',
      url: `/api/admin/users/${inactiveId}`,
      headers: { cookie }
    });
    expect(delRes.statusCode).toBe(200);
    expect(delRes.json()).toEqual({ deleted: true, id: inactiveId });

    const checkRow = await pool.query('SELECT id FROM users WHERE id = $1', [inactiveId]);
    expect(checkRow.rows.length).toBe(0);

    await app.close();
  });
});
