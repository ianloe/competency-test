import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M4: CSV formula injection protection', () => {
  const originalEnv = { ...process.env };
  let exportDir: string;

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    exportDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exports-m4-'));
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'password';
    process.env.EXPORT_STORAGE_DIR = exportDir;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    if (exportDir && fs.existsSync(exportDir)) {
      fs.rmSync(exportDir, { recursive: true, force: true });
    }
  });

  it('neutralises formula-triggering prefixes (=, +, -, @, tab, CR) in CSV exports', async () => {
    await runSeed();
    const pool = getPool();

    const adminId = await createTestUser({
      email: 'admin.m4@company.local',
      displayName: '=CMD|calc!A0',
      password: 'AdminPassword123!',
      accessRoles: ['admin', 'leadership']
    });
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('M4 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, adminId]
    );
    await pool.query(
      `INSERT INTO questions (tier, competency_id, level, type, stem, options_json, correct_answer_json, rationale, status, version)
       VALUES ('core', $1, 1, 'single_best', '+1+1', '[{"id":"a","text":"x"}]', '{"optionIds":["a"]}', '@SUM(1,2)', 'draft', 1)`,
      [comp.rows[0].id]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.m4@company.local', password: 'AdminPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    // 1. Question bank CSV export
    const qCsvRes = await app.inject({
      method: 'GET',
      url: '/api/questions/export?format=csv',
      headers: { cookie }
    });
    expect(qCsvRes.statusCode).toBe(200);
    expect(qCsvRes.body).toContain("'+1+1");
    expect(qCsvRes.body).toContain("'@SUM(1,2)");

    // 2. Individual CSV export
    const indCsvRes = await app.inject({
      method: 'POST',
      url: `/api/exports/individual/${assign.rows[0].id}`,
      headers: { cookie },
      payload: { format: 'csv' }
    });
    expect(indCsvRes.statusCode).toBe(200);
    const dlRes = await app.inject({
      method: 'GET',
      url: indCsvRes.json().downloadUrl,
      headers: { cookie }
    });
    expect(dlRes.statusCode).toBe(200);
    expect(dlRes.body).not.toContain('Staff: =CMD');

    await app.close();
  });
});
