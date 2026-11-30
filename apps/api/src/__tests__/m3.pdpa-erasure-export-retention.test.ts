import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M3: PDPA export completeness, full erasure, and retention enforcement', () => {
  const originalEnv = { ...process.env };
  let exportDir: string;

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    exportDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exports-m3-'));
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

  it('exports written responses and level4 validations in /api/pdpa/my-data, and erases sessions, credentials, files, and PII on /api/pdpa/delete', async () => {
    await runSeed();
    const pool = getPool();

    const userId = await createTestUser({
      email: 'pdpa.user@company.local',
      displayName: 'PDPA User',
      password: 'UserPassword123!',
      accessRoles: ['staff']
    });

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('M3 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, userId]
    );
    const assignmentId = assign.rows[0].id;

    // Create a level4 validation and an export job file
    await pool.query(
      `INSERT INTO level4_validations (assignment_id, competency_id, evidence_summary, status)
       VALUES ($1, $2, 'My personal L4 evidence', 'pending')`,
      [assignmentId, comp.rows[0].id]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'pdpa.user@company.local', password: 'UserPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const exportRes = await app.inject({
      method: 'POST',
      url: `/api/exports/individual/${assignmentId}`,
      headers: { cookie },
      payload: { format: 'csv' }
    });
    expect(exportRes.statusCode).toBe(200);
    const { filename } = exportRes.json() as { filename: string };
    const exportedFilePath = path.join(exportDir, filename);
    expect(fs.existsSync(exportedFilePath)).toBe(true);

    // 1. PDPA export must include level4Validations & exportJobs
    const myDataRes = await app.inject({
      method: 'GET',
      url: '/api/pdpa/my-data',
      headers: { cookie }
    });
    expect(myDataRes.statusCode).toBe(200);
    const myData = myDataRes.json();
    expect(Array.isArray(myData.level4Validations)).toBe(true);
    expect(myData.level4Validations.length).toBe(1);
    expect(Array.isArray(myData.exportJobs)).toBe(true);
    expect(myData.exportJobs.length).toBe(1);

    // 2. PDPA delete must erase password_hash, sessions, export files, and block further session use
    const delRes = await app.inject({
      method: 'POST',
      url: '/api/pdpa/delete',
      headers: { cookie },
      payload: {}
    });
    expect(delRes.statusCode).toBe(200);

    const userRow = await pool.query<{
      password_hash: string | null;
      totp_secret: string | null;
      is_anonymised: boolean;
      is_active: boolean;
    }>(`SELECT password_hash, totp_secret, is_anonymised, is_active FROM users WHERE id = $1`, [userId]);
    expect(userRow.rows[0].is_anonymised).toBe(true);
    expect(userRow.rows[0].is_active).toBe(false);
    expect(userRow.rows[0].password_hash).toBeNull();
    expect(userRow.rows[0].totp_secret).toBeNull();

    const sessRow = await pool.query(`SELECT id FROM auth_sessions WHERE user_id = $1`, [userId]);
    expect(sessRow.rows.length).toBe(0);

    expect(fs.existsSync(exportedFilePath)).toBe(false);

    const meAfter = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie }
    });
    expect(meAfter.statusCode).toBe(401);

    await app.close();
  });

  it('enforces cycle retention_days via POST /api/admin/retention/run', async () => {
    await runSeed();
    const pool = getPool();

    await createTestUser({
      email: 'admin.m3@company.local',
      displayName: 'Admin M3',
      password: 'AdminPassword123!',
      accessRoles: ['admin']
    });
    const staffId = await createTestUser({
      email: 'old.staff@company.local',
      displayName: 'Old Staff',
      password: 'StaffPassword123!',
      accessRoles: ['staff']
    });

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    // Expired closed cycle (ended 400 days ago, retention_days = 365)
    const oldCycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status, retention_days)
       VALUES ('Expired Cycle', $1, NOW() - INTERVAL '420 days', NOW() - INTERVAL '400 days', 'closed', 365)
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [oldCycle.rows[0].id, staffId]
    );
    await pool.query(
      `INSERT INTO self_ratings (assignment_id, competency_id, rating, evidence_note, submitted_at)
       VALUES ($1, $2, 3, 'Old sensitive note', NOW() - INTERVAL '400 days')`,
      [assign.rows[0].id, comp.rows[0].id]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.m3@company.local', password: 'AdminPassword123!' }
    });
    const adminCookie = loginRes.headers['set-cookie'] as string;

    const retRes = await app.inject({
      method: 'POST',
      url: '/api/admin/retention/run',
      headers: { cookie: adminCookie }
    });
    expect(retRes.statusCode).toBe(200);

    const srRow = await pool.query<{ evidence_note: string }>(
      `SELECT evidence_note FROM self_ratings WHERE assignment_id = $1`,
      [assign.rows[0].id]
    );
    expect(srRow.rows.length).toBe(0);

    await app.close();
  });
});
