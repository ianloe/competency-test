import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M5: Assessment session integrity', () => {
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    const pool = getPool();
    await pool.query('DELETE FROM test_sessions');
    await pool.query('DELETE FROM questions');
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  async function seedApprovedCore() {
    await runSeed();
    const pool = getPool();
    const comps = await pool.query<{ id: string }>(
      `SELECT id FROM competencies WHERE tier = 'core' AND is_active = TRUE`
    );
    for (const comp of comps.rows) {
      for (const [lvl, count] of [
        [1, 2],
        [2, 2],
        [3, 1]
      ] as const) {
        for (let i = 0; i < count; i++) {
          await pool.query(
            `INSERT INTO questions (
               tier, role_id, competency_id, level, type, stem,
               options_json, correct_answer_json, rationale, status, version
             ) VALUES ('core', NULL, $1, $2, 'single_best', $3, $4, $5, 'Rationale', 'approved', 1)`,
            [
              comp.id,
              lvl,
              `M5 L${lvl} Q${i + 1}`,
              JSON.stringify([
                { id: 'a', text: 'A' },
                { id: 'b', text: 'B' }
              ]),
              JSON.stringify({ optionIds: ['a'] })
            ]
          );
        }
      }
    }
  }

  it('prevents starting or submitting sessions in a closed cycle and prevents duplicate concurrent sessions', async () => {
    await seedApprovedCore();
    const pool = getPool();
    const userId = await createTestUser({
      email: 'staff.m5@company.local',
      displayName: 'Staff M5',
      password: 'UserPassword123!',
      accessRoles: ['staff']
    });
    await pool.query(`INSERT INTO pdpa_consents (user_id, policy_version) VALUES ($1, 'v1')`, [userId]);

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const closedCycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('Closed M5 Cycle', $1, NOW() - INTERVAL '10 days', NOW() - INTERVAL '1 day', 'closed')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const closedAssign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [closedCycle.rows[0].id, userId]
    );

    const openCycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('Open M5 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const openAssign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [openCycle.rows[0].id, userId]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'staff.m5@company.local', password: 'UserPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    // 1. Starting session in closed cycle must fail with 403
    const closedStart = await app.inject({
      method: 'POST',
      url: '/api/assessments/sessions/start',
      headers: { cookie },
      payload: { assignmentId: closedAssign.rows[0].id, tier: 'core', roleId: null }
    });
    expect(closedStart.statusCode).toBe(403);

    // 2. Concurrent starts in open cycle must create only 1 session
    const [r1, r2] = await Promise.all([
      app.inject({
        method: 'POST',
        url: '/api/assessments/sessions/start',
        headers: { cookie },
        payload: { assignmentId: openAssign.rows[0].id, tier: 'core', roleId: null }
      }),
      app.inject({
        method: 'POST',
        url: '/api/assessments/sessions/start',
        headers: { cookie },
        payload: { assignmentId: openAssign.rows[0].id, tier: 'core', roleId: null }
      })
    ]);
    expect(r1.statusCode).toBe(200);
    expect(r2.statusCode).toBe(200);
    expect(r1.json().session.id).toBe(r2.json().session.id);

    const sessCount = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM test_sessions WHERE assignment_id = $1`,
      [openAssign.rows[0].id]
    );
    expect(Number(sessCount.rows[0].count)).toBe(1);

    await app.close();
  });
});
