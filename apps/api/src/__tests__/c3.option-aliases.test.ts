import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('C3: Opaque option aliases and private question bank', () => {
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
    delete process.env.QUESTION_BANK_DIR;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  async function seedApprovedCoreQuestions() {
    await runSeed();
    const pool = getPool();
    const comps = await pool.query<{ id: string }>(
      `SELECT id FROM competencies WHERE tier = 'core' AND is_active = TRUE`
    );
    // Ensure every core competency has at least 2 L1, 2 L2, 1 L3 approved questions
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
             ) VALUES ('core', NULL, $1, $2, 'single_best', $3, $4, $5, $6, 'approved', 1)`,
            [
              comp.id,
              lvl,
              `Test L${lvl} Q${i + 1}`,
              JSON.stringify([
                { id: 'a', text: 'Option Alpha' },
                { id: 'b', text: 'Option Beta' },
                { id: 'c', text: 'Option Gamma' },
                { id: 'd', text: 'Option Delta' }
              ]),
              JSON.stringify({ optionIds: ['a'] }),
              'Secret rationale text that must never leak',
            ]
          );
        }
      }
    }
  }

  async function createAssignedUser(email: string) {
    const userId = await createTestUser({
      email,
      displayName: email,
      password: 'UserPassword123!',
      accessRoles: ['staff']
    });
    const pool = getPool();
    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('C3 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, userId]
    );
    await pool.query(
      `INSERT INTO pdpa_consents (user_id, policy_version) VALUES ($1, 'v1')`,
      [userId]
    );
    return { userId, assignmentId: assign.rows[0].id };
  }

  it('generates distinct opaque option aliases per session, leaks no answers/rationales, and maps aliases on save/resume/submit', async () => {
    await seedApprovedCoreQuestions();
    const u1 = await createAssignedUser('u1.c3@company.local');
    const u2 = await createAssignedUser('u2.c3@company.local');

    const app = await buildApp();
    const login1 = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'u1.c3@company.local', password: 'UserPassword123!' }
    });
    const cookie1 = login1.headers['set-cookie'] as string;

    const login2 = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'u2.c3@company.local', password: 'UserPassword123!' }
    });
    const cookie2 = login2.headers['set-cookie'] as string;

    const start1 = await app.inject({
      method: 'POST',
      url: '/api/assessments/sessions/start',
      headers: { cookie: cookie1 },
      payload: { assignmentId: u1.assignmentId, tier: 'core', roleId: null }
    });
    expect(start1.statusCode).toBe(200);
    const body1 = start1.json();

    const start2 = await app.inject({
      method: 'POST',
      url: '/api/assessments/sessions/start',
      headers: { cookie: cookie2 },
      payload: { assignmentId: u2.assignmentId, tier: 'core', roleId: null }
    });
    expect(start2.statusCode).toBe(200);
    const body2 = start2.json();

    // Scan entire payload for forbidden fields / rationale leakage
    const serialized1 = JSON.stringify(body1);
    expect(serialized1).not.toContain('optionAliases');
    expect(serialized1).not.toContain('correctAnswer');
    expect(serialized1).not.toContain('correct_answer');
    expect(serialized1).not.toContain('rationale');
    expect(serialized1).not.toContain('rubric');
    expect(serialized1).not.toContain('Secret rationale text');

    const q1 = body1.questions[0];
    const q2 = body2.questions.find((q: { id: string }) => q.id === q1.id);
    expect(q2).toBeDefined();

    const ids1 = q1.options.map((o: { id: string }) => o.id);
    const ids2 = q2.options.map((o: { id: string }) => o.id);
    expect(ids1).not.toContain('a');
    expect(ids1).not.toContain('b');
    expect(ids1).not.toEqual(ids2);

    // Reject unknown alias
    const badAliasRes = await app.inject({
      method: 'PUT',
      url: `/api/assessments/sessions/${body1.session.id}/response`,
      headers: { cookie: cookie1 },
      payload: {
        questionId: q1.id,
        selectedAnswer: { optionIds: ['a'] }
      }
    });
    expect(badAliasRes.statusCode).toBe(400);

    // Reject duplicate alias
    const dupAliasRes = await app.inject({
      method: 'PUT',
      url: `/api/assessments/sessions/${body1.session.id}/response`,
      headers: { cookie: cookie1 },
      payload: {
        questionId: q1.id,
        selectedAnswer: { optionIds: [ids1[0], ids1[0]] }
      }
    });
    expect(dupAliasRes.statusCode).toBe(400);

    // Save valid alias
    const alphaOption = q1.options.find((o: { text: string }) => o.text === 'Option Alpha');
    const saveRes = await app.inject({
      method: 'PUT',
      url: `/api/assessments/sessions/${body1.session.id}/response`,
      headers: { cookie: cookie1 },
      payload: {
        questionId: q1.id,
        selectedAnswer: { optionIds: [alphaOption.id] }
      }
    });
    expect(saveRes.statusCode).toBe(200);

    // Resume session returns the alias in savedAnswer
    const resumeRes = await app.inject({
      method: 'GET',
      url: `/api/assessments/sessions/${body1.session.id}`,
      headers: { cookie: cookie1 }
    });
    expect(resumeRes.statusCode).toBe(200);
    const resumedQ = resumeRes.json().questions.find((q: { id: string }) => q.id === q1.id);
    expect(resumedQ.savedAnswer).toEqual({ optionIds: [alphaOption.id] });

    // Submit session and verify score was recorded for real option 'a'
    const submitRes = await app.inject({
      method: 'POST',
      url: `/api/assessments/sessions/${body1.session.id}/submit`,
      headers: { cookie: cookie1 }
    });
    expect(submitRes.statusCode).toBe(200);

    const pool = getPool();
    const respRow = await pool.query<{ points_earned: string; selected_answer_json: { optionIds: string[] } }>(
      `SELECT points_earned::text, selected_answer_json FROM test_responses WHERE session_id = $1 AND question_id = $2`,
      [body1.session.id, q1.id]
    );
    expect(respRow.rows[0].selected_answer_json).toEqual({ optionIds: ['a'] });
    expect(Number(respRow.rows[0].points_earned)).toBeGreaterThan(0);

    await app.close();
  });

  it('loads questions from QUESTION_BANK_DIR when configured', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qbank-'));
    try {
      const customGroup = {
        label: 'Custom Core',
        roleSlug: null,
        questions: [
          {
            tier: 'core',
            roleSlug: null,
            competencySlug: 'ai-genai-fundamentals',
            level: 1,
            type: 'single_best',
            stem: 'Private bank sample question stem?',
            options: [
              { id: 'opt1', text: 'First' },
              { id: 'opt2', text: 'Second' }
            ],
            correctAnswer: { optionIds: ['opt1'] },
            rationale: 'Because first.',
            sourceReference: 'Private Bank v1'
          }
        ]
      };
      fs.writeFileSync(path.join(tmpDir, 'custom.json'), JSON.stringify(customGroup));
      process.env.QUESTION_BANK_DIR = tmpDir;

      await runSeed();

      const pool = getPool();
      const qRes = await pool.query(
        `SELECT stem FROM questions WHERE stem = 'Private bank sample question stem?'`
      );
      expect(qRes.rows.length).toBe(1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
