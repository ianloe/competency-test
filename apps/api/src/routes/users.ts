import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getPool } from '../db/pool.js';
import { requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';
import { hashPassword } from '../services/authCrypto.js';
import type { AppConfig } from '../config.js';

const AccessRoleEnum = z.enum(['staff', 'manager', 'sme_reviewer', 'admin', 'leadership']);

const CreateUserSchema = z.object({
  email: z.string().email().max(200),
  displayName: z.string().min(2).max(120),
  staffCode: z.string().max(40).nullable().optional(),
  departmentFunction: z.string().min(2).max(120).default('Digital & Technology'),
  managerId: z.string().uuid().nullable().optional(),
  primaryRoleId: z.string().uuid().nullable().optional(),
  secondaryRoleId: z.string().uuid().nullable().optional(),
  password: z.string().min(12).max(128).optional(),
  accessRoles: z.array(AccessRoleEnum).min(1).default(['staff'])
});

const UpdateUserSchema = CreateUserSchema.partial().extend({
  isActive: z.boolean().optional()
});

export async function registerUserAdminRoutes(app: FastifyInstance, config: AppConfig): Promise<void> {
  app.get('/api/admin/users', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const { includeInactive } = (request.query || {}) as { includeInactive?: string };
    const onlyActive = includeInactive === 'false';
    const pool = getPool();

    const usersRes = await pool.query<{
      id: string;
      email: string;
      display_name: string;
      staff_code: string | null;
      department_function: string;
      manager_id: string | null;
      primary_role_id: string | null;
      secondary_role_id: string | null;
      is_active: boolean;
      is_anonymised: boolean;
    }>(
      `SELECT id, email, display_name, staff_code, department_function,
              manager_id, primary_role_id, secondary_role_id, is_active, is_anonymised
       FROM users
       ${onlyActive ? 'WHERE is_active = TRUE AND is_anonymised = FALSE' : ''}
       ORDER BY is_anonymised ASC, display_name ASC`
    );

    const rolesRes = await pool.query<{ user_id: string; access_role: string }>(
      'SELECT user_id, access_role FROM user_access_roles'
    );
    const rolesMap = new Map<string, string[]>();
    for (const r of rolesRes.rows) {
      const list = rolesMap.get(r.user_id) || [];
      list.push(r.access_role);
      rolesMap.set(r.user_id, list);
    }

    return {
      users: usersRes.rows.map((u) => ({
        id: u.id,
        email: u.email,
        displayName: u.display_name,
        staffCode: u.staff_code,
        departmentFunction: u.department_function,
        managerId: u.manager_id,
        primaryRoleId: u.primary_role_id,
        secondaryRoleId: u.secondary_role_id,
        isActive: u.is_active,
        isAnonymised: u.is_anonymised,
        accessRoles: rolesMap.get(u.id) || []
      }))
    };
  });

  app.post('/api/admin/users', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const parsed = CreateUserSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid user payload.', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    if (config.AUTH_MODE !== 'proxy' && !d.password) {
      return reply.code(400).send({ error: 'Temporary password is required in password mode.' });
    }

    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      const pwHash = d.password ? hashPassword(d.password) : null;
      const mustChangePassword = Boolean(d.password);
      const ins = await client.query<{ id: string }>(
        `INSERT INTO users (
           email, display_name, staff_code, department_function,
           manager_id, primary_role_id, secondary_role_id, password_hash, must_change_password, is_active
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
         RETURNING id`,
        [
          d.email.trim().toLowerCase(),
          d.displayName.trim(),
          d.staffCode?.trim() || null,
          d.departmentFunction.trim(),
          d.managerId ?? null,
          d.primaryRoleId ?? null,
          d.secondaryRoleId ?? null,
          pwHash,
          mustChangePassword
        ]
      );
      const userId = ins.rows[0].id;

      for (const role of new Set(d.accessRoles)) {
        await client.query(
          `INSERT INTO user_access_roles (user_id, access_role) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [userId, role]
        );
      }

      // Auto-assign new active user to any open cycles
      await client.query(
        `INSERT INTO assessment_assignments (cycle_id, user_id, primary_role_id, secondary_role_id)
         SELECT id, $1, $2, $3 FROM assessment_cycles WHERE status = 'open'
         ON CONFLICT (cycle_id, user_id) DO NOTHING`,
        [userId, d.primaryRoleId ?? null, d.secondaryRoleId ?? null]
      );

      await client.query('COMMIT');
      await recordAudit(request.currentUser!.id, 'user.create', 'user', userId, null, {
        email: d.email.trim().toLowerCase(),
        displayName: d.displayName.trim(),
        staffCode: d.staffCode?.trim() || null,
        departmentFunction: d.departmentFunction.trim(),
        managerId: d.managerId ?? null,
        primaryRoleId: d.primaryRoleId ?? null,
        secondaryRoleId: d.secondaryRoleId ?? null,
        accessRoles: d.accessRoles
      });
      return reply.code(201).send({ id: userId });
    } catch (err: unknown) {
      await client.query('ROLLBACK');
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        return reply.code(409).send({ error: 'A user with that email or staff code already exists.' });
      }
      throw err;
    } finally {
      client.release();
    }
  });

  app.patch('/api/admin/users/:id', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid user ID.' });
    }
    const parsed = UpdateUserSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid user update payload.', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const pool = getPool();
    const existingRes = await pool.query(
      `SELECT id, email, display_name, staff_code, department_function,
              manager_id, primary_role_id, secondary_role_id, is_active, is_anonymised
       FROM users WHERE id = $1`,
      [id]
    );
    if (existingRes.rows.length === 0) return reply.code(404).send({ error: 'User not found.' });

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE users
         SET email = COALESCE($1, email),
             display_name = COALESCE($2, display_name),
             staff_code = CASE WHEN $3::boolean THEN $4 ELSE staff_code END,
             department_function = COALESCE($5, department_function),
             manager_id = CASE WHEN $6::boolean THEN $7 ELSE manager_id END,
             primary_role_id = CASE WHEN $8::boolean THEN $9 ELSE primary_role_id END,
             secondary_role_id = CASE WHEN $10::boolean THEN $11 ELSE secondary_role_id END,
             is_active = COALESCE($12, is_active),
             password_hash = COALESCE($13, password_hash),
             updated_at = NOW()
         WHERE id = $14`,
        [
          d.email ? d.email.trim().toLowerCase() : null,
          d.displayName ? d.displayName.trim() : null,
          d.staffCode !== undefined,
          d.staffCode?.trim() || null,
          d.departmentFunction ? d.departmentFunction.trim() : null,
          d.managerId !== undefined,
          d.managerId ?? null,
          d.primaryRoleId !== undefined,
          d.primaryRoleId ?? null,
          d.secondaryRoleId !== undefined,
          d.secondaryRoleId ?? null,
          d.isActive ?? null,
          d.password ? hashPassword(d.password) : null,
          id
        ]
      );

      if (d.accessRoles) {
        await client.query('DELETE FROM user_access_roles WHERE user_id = $1', [id]);
        for (const role of new Set(d.accessRoles)) {
          await client.query(
            `INSERT INTO user_access_roles (user_id, access_role) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [id, role]
          );
        }
      }

      if (d.primaryRoleId !== undefined || d.secondaryRoleId !== undefined) {
        await client.query(
          `UPDATE assessment_assignments a
           SET primary_role_id = u.primary_role_id,
               secondary_role_id = u.secondary_role_id
           FROM users u, assessment_cycles c
           WHERE a.user_id = u.id AND a.cycle_id = c.id AND c.status = 'open' AND u.id = $1`,
          [id]
        );
      }

      if (d.isActive === false || d.password || d.accessRoles) {
        await client.query('DELETE FROM auth_sessions WHERE user_id = $1', [id]);
      }

      await client.query('COMMIT');
      await recordAudit(request.currentUser!.id, 'user.update', 'user', id, existingRes.rows[0], {
        ...d,
        password: d.password ? '[REDACTED]' : undefined
      });
      return { updated: true };
    } catch (err: unknown) {
      await client.query('ROLLBACK');
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        return reply.code(409).send({ error: 'Another user already uses that email or staff ID.' });
      }
      throw err;
    } finally {
      client.release();
    }
  });

  app.delete('/api/admin/users/:id', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid user ID.' });
    }
    if (id === request.currentUser!.id) {
      return reply.code(400).send({ error: 'You cannot delete your own account.' });
    }

    const pool = getPool();
    const existingRes = await pool.query<{ id: string; email: string; display_name: string }>(
      'SELECT id, email, display_name FROM users WHERE id = $1',
      [id]
    );
    if (existingRes.rows.length === 0) {
      return reply.code(404).send({ error: 'User not found.' });
    }

    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    await recordAudit(request.currentUser!.id, 'user.delete', 'user', id, existingRes.rows[0], null);
    return { deleted: true, id };
  });

  app.post('/api/admin/users/:id/reset-assessment', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid user ID.' });
    }
    const parsedBody = z
      .object({
        clearRatings: z.boolean().optional().default(false)
      })
      .strict()
      .safeParse(request.body ?? {});
    if (!parsedBody.success) {
      return reply.code(400).send({ error: 'Invalid reset payload.' });
    }
    const { clearRatings } = parsedBody.data;

    const pool = getPool();
    const userRes = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (userRes.rows.length === 0) {
      return reply.code(404).send({ error: 'User not found.' });
    }

    const assignRes = await pool.query<{ id: string }>(
      `SELECT a.id
       FROM assessment_assignments a
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE a.user_id = $1 AND c.status = 'open'`,
      [id]
    );
    const assignmentIds = assignRes.rows.map((r) => r.id);
    if (assignmentIds.length === 0) {
      return { reset: true, assignmentsReset: 0, sessionsVoided: 0 };
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const voidRes = await client.query(
        `UPDATE test_sessions
         SET status = 'voided'
         WHERE assignment_id = ANY($1::uuid[]) AND status != 'voided'`,
        [assignmentIds]
      );
      await client.query(
        `DELETE FROM competency_test_results WHERE assignment_id = ANY($1::uuid[])`,
        [assignmentIds]
      );
      if (clearRatings) {
        await client.query(`DELETE FROM self_ratings WHERE assignment_id = ANY($1::uuid[])`, [assignmentIds]);
        await client.query(`DELETE FROM manager_ratings WHERE assignment_id = ANY($1::uuid[])`, [assignmentIds]);
        await client.query(`DELETE FROM level4_validations WHERE assignment_id = ANY($1::uuid[])`, [assignmentIds]);
      }
      await client.query(
        `UPDATE assessment_assignments SET status = 'not_started' WHERE id = ANY($1::uuid[])`,
        [assignmentIds]
      );
      await client.query('COMMIT');

      const sessionsVoided = voidRes.rowCount ?? 0;
      await recordAudit(request.currentUser!.id, 'assessment.reset', 'user', id, null, {
        assignmentsReset: assignmentIds.length,
        sessionsVoided,
        clearRatings
      });
      return { reset: true, assignmentsReset: assignmentIds.length, sessionsVoided };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  app.get('/api/admin/cycles', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const pool = getPool();
    const res = await pool.query(
      `SELECT c.id, c.name, c.starts_at, c.ends_at, c.status, c.retention_days,
              COUNT(a.id)::int AS assigned_count
       FROM assessment_cycles c
       LEFT JOIN assessment_assignments a ON a.cycle_id = c.id
       GROUP BY c.id
       ORDER BY c.starts_at DESC`
    );
    return { cycles: res.rows };
  });
}
