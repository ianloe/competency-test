import { getPool } from './pool.js';
import { hashPassword, encryptTotpSecret } from '../services/authCrypto.js';
import type { AppConfig } from '../config.js';

export async function migratePlaintextTotpSecrets(keyMaterial?: string): Promise<number> {
  if (!keyMaterial && process.env.NODE_ENV === 'production') {
    return 0;
  }
  const pool = getPool();
  const res = await pool.query<{ id: string; totp_secret: string }>(
    `SELECT id, totp_secret FROM users WHERE totp_secret IS NOT NULL AND totp_secret NOT LIKE 'enc:v1:%'`
  );
  for (const row of res.rows) {
    const encrypted = encryptTotpSecret(row.totp_secret, keyMaterial);
    await pool.query(`UPDATE users SET totp_secret = $1 WHERE id = $2`, [encrypted, row.id]);
  }
  return res.rows.length;
}

export async function disableExampleOrgAccounts(): Promise<number> {
  const pool = getPool();
  await pool.query(
    `DELETE FROM auth_sessions
     WHERE user_id IN (SELECT id FROM users WHERE LOWER(email) LIKE '%@example.org')`
  );
  const res = await pool.query(
    `UPDATE users
     SET is_active = FALSE, password_hash = NULL, updated_at = NOW()
     WHERE LOWER(email) LIKE '%@example.org' AND (is_active = TRUE OR password_hash IS NOT NULL)`
  );
  return res.rowCount ?? 0;
}

export async function ensureBootstrapAdmin(config: AppConfig): Promise<boolean> {
  if (!config.BOOTSTRAP_ADMIN_EMAIL || !config.BOOTSTRAP_ADMIN_PASSWORD) {
    return false;
  }

  const pool = getPool();
  const existingAdmin = await pool.query(
    `SELECT 1
     FROM user_access_roles uar
     JOIN users u ON u.id = uar.user_id
     WHERE uar.access_role = 'admin' AND u.is_active = TRUE
     LIMIT 1`
  );
  if (existingAdmin.rows.length > 0) {
    return false;
  }

  const email = config.BOOTSTRAP_ADMIN_EMAIL.trim().toLowerCase();
  const pwHash = hashPassword(config.BOOTSTRAP_ADMIN_PASSWORD);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const userRes = await client.query<{ id: string }>(
      `INSERT INTO users (
         email, display_name, department_function, password_hash, must_change_password, is_active
       ) VALUES ($1, 'System Administrator', 'Administration', $2, TRUE, TRUE)
       ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           must_change_password = TRUE,
           is_active = TRUE,
           updated_at = NOW()
       RETURNING id`,
      [email, pwHash]
    );
    const userId = userRes.rows[0].id;
    await client.query(
      `INSERT INTO user_access_roles (user_id, access_role)
       VALUES ($1, 'admin')
       ON CONFLICT (user_id, access_role) DO NOTHING`,
      [userId]
    );
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
