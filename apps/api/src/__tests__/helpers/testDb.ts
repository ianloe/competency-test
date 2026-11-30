import { getPool, closePool } from '../../db/pool.js';
import { runMigrations } from '../../db/migrate.js';
import { hashPassword } from '../../services/authCrypto.js';

export const TEST_DB_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://testuser:testpass@127.0.0.1:5439/competency_test';

export async function setupTestDb(): Promise<void> {
  process.env.DATABASE_URL = TEST_DB_URL;
  await closePool();
  await runMigrations();
}

export async function resetTestUsersAndData(): Promise<void> {
  const pool = getPool();
  await pool.query(`
    DELETE FROM audit_logs;
    DELETE FROM export_jobs;
    DELETE FROM level4_validations;
    DELETE FROM manager_ratings;
    DELETE FROM self_ratings;
    DELETE FROM competency_test_results;
    DELETE FROM written_evaluations;
    DELETE FROM test_responses;
    DELETE FROM test_sessions;
    DELETE FROM assessment_assignments;
    DELETE FROM assessment_cycles;
    DELETE FROM pdpa_consents;
    DELETE FROM auth_challenges;
    DELETE FROM webauthn_credentials;
    DELETE FROM auth_sessions;
    DELETE FROM user_access_roles;
    DELETE FROM users;
  `);
}

export async function createTestUser(opts: {
  email: string;
  displayName: string;
  password?: string;
  accessRoles?: string[];
  departmentFunction?: string;
  managerId?: string | null;
}): Promise<string> {
  const pool = getPool();
  const pwHash = opts.password ? hashPassword(opts.password) : null;
  const res = await pool.query<{ id: string }>(
    `INSERT INTO users (email, display_name, department_function, manager_id, password_hash, is_active)
     VALUES ($1, $2, $3, $4, $5, TRUE)
     RETURNING id`,
    [
      opts.email.toLowerCase(),
      opts.displayName,
      opts.departmentFunction || 'Digital & Technology',
      opts.managerId ?? null,
      pwHash
    ]
  );
  const userId = res.rows[0].id;
  for (const role of opts.accessRoles || ['staff']) {
    await pool.query(
      `INSERT INTO user_access_roles (user_id, access_role) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [userId, role]
    );
  }
  return userId;
}
