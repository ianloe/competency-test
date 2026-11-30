import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { setupTestDb, resetTestUsersAndData, createTestUser } from './helpers/testDb.js';
import { closePool } from '../db/pool.js';
import { buildApp } from '../index.js';

describe('C1: Fail closed on auth mode and disable dev impersonation by default', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    await resetTestUsersAndData();
    delete process.env.AUTH_MODE;
    process.env.NODE_ENV = 'test';
  });

  it('rejects x-dev-user-email with 401 when AUTH_MODE is unset (defaults to password)', async () => {
    await createTestUser({
      email: 'alice@example.com',
      displayName: 'Alice',
      password: 'StrongPassword123!',
      accessRoles: ['admin']
    });

    const app = await buildApp();
    const res = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { 'x-dev-user-email': 'alice@example.com' }
    });
    expect(res.statusCode).toBe(401);
    await app.close();
  });

  it('returns 404 for /api/dev/users when AUTH_MODE defaults to password', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'GET',
      url: '/api/dev/users'
    });
    expect(res.statusCode).toBe(404);
    await app.close();
  });

  it('does not expose authMode on /api/health', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'GET',
      url: '/api/health'
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).not.toHaveProperty('authMode');
    await app.close();
  });

  it('refuses to start (throws) when NODE_ENV=production and AUTH_MODE=dev, or invalid AUTH_MODE', async () => {
    const { loadConfig } = await import('../config.js');
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        AUTH_MODE: 'dev',
        DATABASE_URL: 'postgresql://u:p@localhost:5432/db'
      })
    ).toThrow();

    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        AUTH_MODE: 'oidc',
        DATABASE_URL: 'postgresql://u:p@localhost:5432/db'
      })
    ).toThrow();
  });
});
