import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M6: Separation of duties for question approval and written marking', () => {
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

  it('prevents authors from approving their own questions (single and bulk) and prevents candidates from marking their own written responses', async () => {
    await runSeed();
    const pool = getPool();

    const authorId = await createTestUser({
      email: 'author.m6@company.local',
      displayName: 'Author M6',
      password: 'Password123456!',
      accessRoles: ['sme_reviewer', 'admin', 'staff']
    });
    await createTestUser({
      email: 'reviewer.m6@company.local',
      displayName: 'Reviewer M6',
      password: 'Password123456!',
      accessRoles: ['sme_reviewer']
    });

    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);

    const app = await buildApp();
    const authorLogin = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'author.m6@company.local', password: 'Password123456!' }
    });
    const authorCookie = authorLogin.headers['set-cookie'] as string;

    const revLogin = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'reviewer.m6@company.local', password: 'Password123456!' }
    });
    const revCookie = revLogin.headers['set-cookie'] as string;

    // Author creates a draft question
    const qRes = await app.inject({
      method: 'POST',
      url: '/api/questions',
      headers: { cookie: authorCookie },
      payload: {
        tier: 'core',
        competencyId: comp.rows[0].id,
        level: 1,
        type: 'single_best',
        stem: 'M6 authored question?',
        options: [
          { id: 'a', text: 'Yes' },
          { id: 'b', text: 'No' }
        ],
        correctAnswer: { optionIds: ['a'] },
        rationale: 'Because yes.'
      }
    });
    expect(qRes.statusCode).toBe(201);
    const qId = qRes.json().id;

    // 1. Author cannot approve their own question
    const selfApprove = await app.inject({
      method: 'POST',
      url: `/api/questions/${qId}/transition`,
      headers: { cookie: authorCookie },
      payload: { status: 'approved' }
    });
    expect(selfApprove.statusCode).toBe(403);

    // 2. Bulk approve by author must NOT approve their own question
    const bulkSelf = await app.inject({
      method: 'POST',
      url: '/api/questions/bulk-approve',
      headers: { cookie: authorCookie },
      payload: {}
    });
    expect(bulkSelf.statusCode).toBe(200);
    const qRow = await pool.query<{ status: string }>('SELECT status FROM questions WHERE id = $1', [qId]);
    expect(qRow.rows[0].status).toBe('draft');

    // 3. Another reviewer CAN approve it
    const otherApprove = await app.inject({
      method: 'POST',
      url: `/api/questions/${qId}/transition`,
      headers: { cookie: revCookie },
      payload: { status: 'approved' }
    });
    expect(otherApprove.statusCode).toBe(200);

    // 4. Candidate cannot mark their own written response
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('M6 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, authorId]
    );
    const sess = await pool.query<{ id: string }>(
      `INSERT INTO test_sessions (assignment_id, tier, status, expires_at, framework_version_id)
       VALUES ($1, 'core', 'submitted', NOW() + INTERVAL '1 hour', $2) RETURNING id`,
      [assign.rows[0].id, fv.rows[0].id]
    );
    const resp = await pool.query<{ id: string }>(
      `INSERT INTO test_responses (session_id, question_id, written_text)
       VALUES ($1, $2, 'My own written answer') RETURNING id`,
      [sess.rows[0].id, qId]
    );
    await pool.query(
      `INSERT INTO written_evaluations (response_id, status) VALUES ($1, 'pending')`,
      [resp.rows[0].id]
    );

    const selfMark = await app.inject({
      method: 'POST',
      url: `/api/evaluations/written/${resp.rows[0].id}/score`,
      headers: { cookie: authorCookie },
      payload: { humanScore: 10, humanComments: 'Full marks to myself' }
    });
    expect(selfMark.statusCode).toBe(403);

    await app.close();
  });
});
