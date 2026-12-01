import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('Admin user deletion and inactive user filtering', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
    await runSeed();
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

  it('resets submitted assessment sessions and test results for a user in open cycles', async () => {
    const adminId = await createTestUser({
      email: 'admin.reset@company.local',
      displayName: 'Admin Reset',
      password: 'Password123456!',
      accessRoles: ['admin']
    });
    const staffId = await createTestUser({
      email: 'staff.reset@company.local',
      displayName: 'Staff Reset',
      password: 'Password123456!',
      accessRoles: ['staff']
    });
    const pool = getPool();
    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('Reset Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id, status) VALUES ($1, $2, 'completed') RETURNING id`,
      [cycle.rows[0].id, staffId]
    );
    await pool.query(
      `INSERT INTO test_sessions (assignment_id, tier, status, expires_at, framework_version_id)
       VALUES ($1, 'core', 'submitted', NOW() + INTERVAL '1 hour', $2)`,
      [assign.rows[0].id, fv.rows[0].id]
    );
    await pool.query(
      `INSERT INTO competency_test_results (
         assignment_id, competency_id, points_earned, points_available,
         percentage, assessed_level, is_indicative, framework_version_id
       ) VALUES ($1, $2, 5, 10, 50, 1, TRUE, $3)`,
      [assign.rows[0].id, comp.rows[0].id, fv.rows[0].id]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.reset@company.local', password: 'Password123456!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const resetRes = await app.inject({
      method: 'POST',
      url: `/api/admin/users/${staffId}/reset-assessment`,
      headers: { cookie },
      payload: { clearRatings: false }
    });
    expect(resetRes.statusCode).toBe(200);
    expect(resetRes.json()).toEqual({ reset: true, assignmentsReset: 1, sessionsVoided: 1 });

    const sessCheck = await pool.query<{ status: string }>(
      `SELECT status FROM test_sessions WHERE assignment_id = $1`,
      [assign.rows[0].id]
    );
    expect(sessCheck.rows[0].status).toBe('voided');

    const resCheck = await pool.query(
      `SELECT id FROM competency_test_results WHERE assignment_id = $1`,
      [assign.rows[0].id]
    );
    expect(resCheck.rows.length).toBe(0);

    const assignCheck = await pool.query<{ status: string }>(
      `SELECT status FROM assessment_assignments WHERE id = $1`,
      [assign.rows[0].id]
    );
    expect(assignCheck.rows[0].status).toBe('not_started');

    expect(adminId).toBeTruthy();
    await app.close();
  });
});
