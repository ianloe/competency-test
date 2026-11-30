import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { getPool } from '../db/pool.js';
import { runSeed } from '../db/seed.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('H5: Level 4 sign-off ownership and separation of duties', () => {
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

  it('enforces direct manager ownership, blocks self-approval, and prevents one user approving both sides', async () => {
    await runSeed();
    const pool = getPool();

    const directManagerId = await createTestUser({
      email: 'mgr.direct@company.local',
      displayName: 'Direct Manager',
      password: 'Password123456!',
      accessRoles: ['manager', 'sme_reviewer', 'admin']
    });
    const otherManagerId = await createTestUser({
      email: 'mgr.other@company.local',
      displayName: 'Other Manager',
      password: 'Password123456!',
      accessRoles: ['manager']
    });
    const staffId = await createTestUser({
      email: 'staff.h5@company.local',
      displayName: 'Staff H5',
      password: 'Password123456!',
      accessRoles: ['staff', 'sme_reviewer', 'admin'],
      managerId: directManagerId
    });
    const reviewerId = await createTestUser({
      email: 'rev.h5@company.local',
      displayName: 'Reviewer H5',
      password: 'Password123456!',
      accessRoles: ['sme_reviewer']
    });

    const fv = await pool.query<{ id: string }>(`SELECT id FROM framework_versions LIMIT 1`);
    const comp = await pool.query<{ id: string }>(`SELECT id FROM competencies LIMIT 1`);
    const cycle = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status)
       VALUES ('H5 Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', 'open')
       RETURNING id`,
      [fv.rows[0].id]
    );
    const assign = await pool.query<{ id: string }>(
      `INSERT INTO assessment_assignments (cycle_id, user_id) VALUES ($1, $2) RETURNING id`,
      [cycle.rows[0].id, staffId]
    );
    const l4 = await pool.query<{ id: string }>(
      `INSERT INTO level4_validations (assignment_id, competency_id, evidence_summary, status)
       VALUES ($1, $2, 'Led org-wide architecture.', 'pending') RETURNING id`,
      [assign.rows[0].id, comp.rows[0].id]
    );
    const l4Id = l4.rows[0].id;

    const app = await buildApp();

    const loginAs = async (email: string) => {
      const r = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email, password: 'Password123456!' }
      });
      return r.headers['set-cookie'] as string;
    };

    const staffCookie = await loginAs('staff.h5@company.local');
    const otherMgrCookie = await loginAs('mgr.other@company.local');
    const directMgrCookie = await loginAs('mgr.direct@company.local');
    const revCookie = await loginAs('rev.h5@company.local');

    // 1. Staff cannot self-approve even if they hold admin/sme_reviewer
    const selfRes = await app.inject({
      method: 'POST',
      url: `/api/evaluations/level4/${l4Id}/approve`,
      headers: { cookie: staffCookie },
      payload: { decision: 'approved' }
    });
    expect(selfRes.statusCode).toBe(403);

    // 2. Unrelated manager cannot approve
    const otherMgrRes = await app.inject({
      method: 'POST',
      url: `/api/evaluations/level4/${l4Id}/approve`,
      headers: { cookie: otherMgrCookie },
      payload: { decision: 'approved' }
    });
    expect(otherMgrRes.statusCode).toBe(403);

    // 3. Direct manager (who also holds sme_reviewer/admin) can only approve ONE side (manager), not both
    const mgrRes = await app.inject({
      method: 'POST',
      url: `/api/evaluations/level4/${l4Id}/approve`,
      headers: { cookie: directMgrCookie },
      payload: { decision: 'approved' }
    });
    expect(mgrRes.statusCode).toBe(200);
    expect(mgrRes.json()).toMatchObject({
      status: 'pending',
      managerApproved: true,
      reviewerApproved: false
    });

    // 4. Same direct manager cannot also approve the reviewer side
    const sameUserSecondRes = await app.inject({
      method: 'POST',
      url: `/api/evaluations/level4/${l4Id}/approve`,
      headers: { cookie: directMgrCookie },
      payload: { decision: 'approved' }
    });
    expect(sameUserSecondRes.statusCode).toBe(403);

    // 5. A distinct reviewer completes the second sign-off -> approved
    const revRes = await app.inject({
      method: 'POST',
      url: `/api/evaluations/level4/${l4Id}/approve`,
      headers: { cookie: revCookie },
      payload: { decision: 'approved' }
    });
    expect(revRes.statusCode).toBe(200);
    expect(revRes.json()).toMatchObject({
      status: 'approved',
      managerApproved: true,
      reviewerApproved: true
    });

    // Suppress unused variable warning
    expect(otherManagerId).toBeTruthy();
    expect(reviewerId).toBeTruthy();

    await app.close();
  });
});
