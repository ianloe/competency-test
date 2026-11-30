import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M2: Small-group suppression by respondent count', () => {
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

  it('suppresses metrics when headcount >= 5 but fewer than 5 respondents have test results', async () => {
    await runSeed();
    const pool = getPool();

    await createTestUser({
      email: 'lead.m2@company.local',
      displayName: 'Leadership M2',
      password: 'Password123456!',
      accessRoles: ['leadership']
    });

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const role = await pool.query<{ id: string }>(`SELECT id FROM roles LIMIT 1`);
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies WHERE tier = 'core' LIMIT 1`);

    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('M2 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );

    // 5 users in the same department & role, all assigned to the open cycle
    const assignmentIds: string[] = [];
    for (let i = 0; i < 5; i++) {
      const uid = await createTestUser({
        email: `dept.staff${i}@company.local`,
        displayName: `Dept Staff ${i}`,
        password: 'Password123456!',
        accessRoles: ['staff'],
        departmentFunction: 'Platform Engineering'
      });
      const assign = await pool.query<{ id: string }>(
        `INSERT INTO assessment_assignments (cycle_id, user_id, primary_role_id)
         VALUES ($1, $2, $3) RETURNING id`,
        [cycle.rows[0].id, uid, role.rows[0].id]
      );
      assignmentIds.push(assign.rows[0].id);
    }

    // ONLY 1 user has a competency_test_results row!
    await pool.query(
      `INSERT INTO competency_test_results (
         assignment_id, competency_id, points_earned, points_available,
         percentage, assessed_level, is_indicative, framework_version_id
       ) VALUES ($1, $2, 10, 10, 100, 3, TRUE, $3)`,
      [assignmentIds[0], comp.rows[0].id, fv.rows[0].id]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'lead.m2@company.local', password: 'Password123456!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const orgRes = await app.inject({
      method: 'GET',
      url: '/api/dashboards/org',
      headers: { cookie }
    });
    expect(orgRes.statusCode).toBe(200);
    const body = orgRes.json();

    const fnGroup = body.byFunction.find((f: { functionName: string }) => f.functionName === 'Platform Engineering');
    expect(fnGroup).toBeDefined();
    expect(fnGroup.suppressed).toBe(true);
    expect(fnGroup.metrics).toBeNull();

    const roleGroup = body.byRole.find((r: { roleId: string }) => r.roleId === role.rows[0].id);
    expect(roleGroup).toBeDefined();
    expect(roleGroup.suppressed).toBe(true);
    expect(roleGroup.metrics).toBeNull();

    const cycleTrend = body.cycleTrends.find((c: { cycleId: string }) => c.cycleId === cycle.rows[0].id);
    expect(cycleTrend).toBeDefined();
    expect(cycleTrend.suppressed).toBe(true);
    expect(cycleTrend.metrics).toBeNull();

    await app.close();
  });
});
