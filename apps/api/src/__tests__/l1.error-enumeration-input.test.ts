import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { buildApp } from '../index.js';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';

describe('L1: Error detail leakage, account enumeration, and UUID input validation', () => {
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

  it('returns 400 instead of 500 PG error on malformed UUID params and never leaks stack traces', async () => {
    await createTestUser({
      email: 'admin.l1@company.local',
      displayName: 'Admin L1',
      password: 'Password123456!',
      accessRoles: ['admin', 'sme_reviewer', 'manager']
    });

    const app = await buildApp();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'admin.l1@company.local', password: 'Password123456!' }
    });
    const cookie = loginRes.headers['set-cookie'] as string;

    const endpoints = [
      { method: 'PATCH' as const, url: '/api/admin/users/not-a-uuid', payload: { displayName: 'Test' } },
      { method: 'POST' as const, url: '/api/questions/not-a-uuid/transition', payload: { status: 'approved' } },
      { method: 'GET' as const, url: '/api/reports/individual/not-a-uuid' },
      { method: 'GET' as const, url: '/api/ratings/manager/not-a-uuid' },
      { method: 'POST' as const, url: '/api/evaluations/written/not-a-uuid/score', payload: { humanScore: 5 } }
    ];

    for (const ep of endpoints) {
      const res = await app.inject({
        method: ep.method,
        url: ep.url,
        headers: { cookie },
        ...(ep.payload ? { payload: ep.payload } : {})
      });
      expect(res.statusCode).toBe(400);
      expect(res.body).not.toContain('invalid input syntax for type uuid');
      expect(res.body).not.toContain('stack');
    }

    await app.close();
  });

  it('returns generic 500 error without internal details on unhandled exceptions', async () => {
    const app = await buildApp();
    app.get('/api/test-internal-error', async () => {
      throw new Error('FATAL_INTERNAL_DB_SECRET_DETAIL');
    });

    const res = await app.inject({ method: 'GET', url: '/api/test-internal-error' });
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toContain('FATAL_INTERNAL_DB_SECRET_DETAIL');
    expect(res.json()).toEqual({ error: 'An internal server error occurred.' });
    await app.close();
  });
});
