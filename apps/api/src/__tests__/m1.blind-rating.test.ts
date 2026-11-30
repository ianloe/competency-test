import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('M1: Manager blind-rating enforcement', () => {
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

  it('hides staff self-ratings from manager until manager submits all competencies, including in individual reports', async () => {
    await runSeed();
    const pool = getPool();

    const managerId = await createTestUser({
      email: 'mgr.m1@company.local',
      displayName: 'Manager M1',
      password: 'Password123456!',
      accessRoles: ['manager']
    });
    const staffId = await createTestUser({
      email: 'staff.m1@company.local',
      displayName: 'Staff M1',
      password: 'Password123456!',
      accessRoles: ['staff'],
      managerId
    });

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('M1 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, staffId]
    );
    const assignmentId = assign.rows[0].id;

    const comps = await pool.query<{ id: string }>(
      `SELECT id FROM competencies WHERE tier = 'core' AND is_active = TRUE`
    );
    expect(comps.rows.length).toBeGreaterThan(1);

    // Staff submits self-ratings for all core competencies
    for (const c of comps.rows) {
      await pool.query(
        `INSERT INTO self_ratings (assignment_id, competency_id, rating, evidence_note, submitted_at)
         VALUES ($1, $2, 3, 'Secret self evidence', NOW())`,
        [assignmentId, c.id]
      );
    }

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'mgr.m1@company.local', password: 'Password123456!' }
    });
    const mgrCookie = loginRes.headers['set-cookie'] as string;

    // 1. Manager submits only ONE competency rating (partial submission bypass attempt)
    const partialRes = await app.inject({
      method: 'PUT',
      url: `/api/ratings/manager/${assignmentId}`,
      headers: { cookie: mgrCookie },
      payload: {
        entries: [{ competencyId: comps.rows[0].id, rating: 2, note: 'Partial' }]
      }
    });
    expect(partialRes.statusCode).toBe(200);

    // Manager rating GET must still hide selfRatings
    const getMgrRes = await app.inject({
      method: 'GET',
      url: `/api/ratings/manager/${assignmentId}`,
      headers: { cookie: mgrCookie }
    });
    expect(getMgrRes.statusCode).toBe(200);
    expect(getMgrRes.json().managerSubmitted).toBe(false);
    expect(getMgrRes.json().selfRatings).toEqual([]);

    // 2. Individual report must also hide selfRating from manager before all competencies are rated
    const reportBeforeRes = await app.inject({
      method: 'GET',
      url: `/api/reports/individual/${assignmentId}`,
      headers: { cookie: mgrCookie }
    });
    expect(reportBeforeRes.statusCode).toBe(200);
    for (const row of reportBeforeRes.json().rows) {
      expect(row.selfRating).toBeNull();
    }

    // 3. Manager submits ALL competencies
    const fullRes = await app.inject({
      method: 'PUT',
      url: `/api/ratings/manager/${assignmentId}`,
      headers: { cookie: mgrCookie },
      payload: {
        entries: comps.rows.map((c) => ({ competencyId: c.id, rating: 2, note: 'Complete' }))
      }
    });
    expect(fullRes.statusCode).toBe(200);

    const getAfterRes = await app.inject({
      method: 'GET',
      url: `/api/ratings/manager/${assignmentId}`,
      headers: { cookie: mgrCookie }
    });
    expect(getAfterRes.json().managerSubmitted).toBe(true);
    expect(getAfterRes.json().selfRatings.length).toBe(comps.rows.length);

    await app.close();
  });
});
