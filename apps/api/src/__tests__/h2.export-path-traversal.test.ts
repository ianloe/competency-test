import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('H2: Path traversal protection in export routes', () => {
  const originalEnv = { ...process.env };
  let exportDir: string;

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    exportDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exports-h2-'));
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

  it('rejects path traversal in format on /api/exports/individual/:assignmentId and /api/exports/org', async () => {
    const adminId = await createTestUser({
      email: 'admin.h2@company.local',
      displayName: 'Admin H2',
      password: 'AdminPassword123!',
      accessRoles: ['admin', 'leadership']
    });
    const pool = getPool();
    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('H2 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, adminId]
    );

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.h2@company.local', password: 'AdminPassword123!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const traversalInd = await app.inject({
      method: 'POST',
      url: `/api/exports/individual/${assign.rows[0].id}`,
      headers: { cookie },
      payload: { format: 'x/../../../escaped.html' }
    });
    expect(traversalInd.statusCode).toBe(400);

    const traversalOrg = await app.inject({
      method: 'POST',
      url: '/api/exports/org',
      headers: { cookie },
      payload: { format: 'x/../../../escaped.html' }
    });
    expect(traversalOrg.statusCode).toBe(400);

    // Also test download containment check if DB has an escaped file_path
    const outsideFile = path.join(os.tmpdir(), 'outside-secret.txt');
    fs.writeFileSync(outsideFile, 'secret');
    try {
      const jobRes = await pool.query<{ id: string }>(
        `INSERT INTO export_jobs (requested_by, export_type, scope_json, file_path, status)
         VALUES ($1, 'org_pdf', '{}'::jsonb, $2, 'completed') RETURNING id`,
        [adminId, outsideFile]
      );
      const dlRes = await app.inject({
        method: 'GET',
        url: `/api/exports/${jobRes.rows[0].id}/download`,
        headers: { cookie }
      });
      expect(dlRes.statusCode).toBe(403);
    } finally {
      if (fs.existsSync(outsideFile)) fs.unlinkSync(outsideFile);
    }

    await app.close();
  });
});
