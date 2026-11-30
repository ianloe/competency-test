import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('L2: AI integration hardening', () => {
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

  it('validates AI config model format, UUID params, and blocks self-scoring via AI', async () => {
    await runSeed();
    const pool = getPool();

    const userId = await createTestUser({
      email: 'rev.l2@company.local',
      displayName: 'Reviewer L2',
      password: 'Password123456!',
      accessRoles: ['admin', 'sme_reviewer', 'staff']
    });

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    const q = await pool.query<{ id: string }>(
      `INSERT INTO questions (tier, competency_id, level, type, stem, options_json, correct_answer_json, rationale, status, version)
       VALUES ('core', $1, 3, 'written_scenario', 'Written stem', '[]', '{}', 'Rubric', 'approved', 1) RETURNING id`,
      [comp.rows[0].id]
    );
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('L2 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, userId]
    );
    const sess = await pool.query<{ id: string }>(
      `INSERT INTO test_sessions (assignment_id, tier, status, expires_at, framework_version_id)
       VALUES ($1, 'core', 'submitted', NOW() + INTERVAL '1 hour', $2) RETURNING id`,
      [assign.rows[0].id, fv.rows[0].id]
    );
    const resp = await pool.query<{ id: string }>(
      `INSERT INTO test_responses (session_id, question_id, written_text)
       VALUES ($1, $2, 'My answer') RETURNING id`,
      [sess.rows[0].id, q.rows[0].id]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'rev.l2@company.local', password: 'Password123456!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    // 1. Reject invalid model string in PUT /api/ai/config
    const badModelRes = await app.inject({
      method: 'PUT',
      url: '/api/ai/config',
      headers: { cookie },
      payload: { model: 'invalid model with spaces; DROP TABLE users;' }
    });
    expect(badModelRes.statusCode).toBe(400);

    // 2. Reject invalid UUIDs on AI endpoints
    const badDraftRes = await app.inject({
      method: 'POST',
      url: '/api/ai/draft-question',
      headers: { cookie },
      payload: { competencyId: 'not-a-uuid', level: 2 }
    });
    expect(badDraftRes.statusCode).toBe(400);

    const badRecRes = await app.inject({
      method: 'POST',
      url: '/api/ai/draft-recommendations/not-a-uuid',
      headers: { cookie }
    });
    expect(badRecRes.statusCode).toBe(400);

    // 3. Block candidate from calling AI propose-written-score on their own response
    const selfAiScoreRes = await app.inject({
      method: 'POST',
      url: `/api/ai/propose-written-score/${resp.rows[0].id}`,
      headers: { cookie }
    });
    expect(selfAiScoreRes.statusCode).toBe(403);

    await app.close();
  });
});
