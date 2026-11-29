import type { FastifyInstance } from 'fastify';
import { getPool } from '../db/pool.js';
import { requireAuth, requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';

export async function registerGovernanceRoutes(app: FastifyInstance): Promise<void> {
  // PDPA: Export own personal data
  app.get('/api/pdpa/my-data', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const userId = request.currentUser!.id;
    const pool = getPool();

    const [profileRes, consentsRes, selfRes, mgrRes, resultsRes] = await Promise.all([
      pool.query(
        'SELECT id, email, display_name, staff_code, department_function, created_at FROM users WHERE id = $1',
        [userId]
      ),
      pool.query('SELECT policy_version, consented_at FROM pdpa_consents WHERE user_id = $1', [userId]),
      pool.query(
        `SELECT sr.competency_id, sr.rating, sr.evidence_note, sr.submitted_at
         FROM self_ratings sr
         JOIN assessment_assignments a ON a.id = sr.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT mr.competency_id, mr.rating, mr.comments, mr.submitted_at
         FROM manager_ratings mr
         JOIN assessment_assignments a ON a.id = mr.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT ctr.competency_id, ctr.percentage, ctr.assessed_level, ctr.computed_at
         FROM competency_test_results ctr
         JOIN assessment_assignments a ON a.id = ctr.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      )
    ]);

    reply.header('Content-Disposition', 'attachment; filename="pdpa-my-data.json"');
    return {
      exportedAt: new Date().toISOString(),
      profile: profileRes.rows[0] || null,
      consents: consentsRes.rows,
      selfRatings: selfRes.rows,
      managerRatings: mgrRes.rows,
      competencyTestResults: resultsRes.rows
    };
  });

  // PDPA: Erase / anonymise personal data
  app.post('/api/pdpa/delete', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { targetUserId } = (request.body || {}) as { targetUserId?: string };
    const isAdmin = request.currentUser!.accessRoles.includes('admin');
    const userId = targetUserId && isAdmin ? targetUserId : request.currentUser!.id;

    if (targetUserId && targetUserId !== request.currentUser!.id && !isAdmin) {
      return reply.code(403).send({ error: 'Only administrators can erase another user\'s data.' });
    }

    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE users
         SET display_name = 'Anonymised User',
             email = $1,
             staff_code = NULL,
             is_active = FALSE,
             is_anonymised = TRUE,
             updated_at = NOW()
         WHERE id = $2`,
        [`anonymised-${userId}@deleted.local`, userId]
      );

      await client.query(
        `UPDATE test_responses tr
         SET written_text = '[ERASED]'
         FROM test_sessions ts
         JOIN assessment_assignments a ON a.id = ts.assignment_id
         WHERE tr.session_id = ts.id AND a.user_id = $1`,
        [userId]
      );

      await client.query(
        `UPDATE self_ratings sr
         SET evidence_note = ''
         FROM assessment_assignments a
         WHERE sr.assignment_id = a.id AND a.user_id = $1`,
        [userId]
      );

      await client.query(
        `UPDATE manager_ratings mr
         SET comments = ''
         FROM assessment_assignments a
         WHERE mr.assignment_id = a.id AND a.user_id = $1`,
        [userId]
      );

      await client.query(
        `UPDATE level4_validations l4
         SET evidence_summary = '[ERASED]', decision_notes = ''
         FROM assessment_assignments a
         WHERE l4.assignment_id = a.id AND a.user_id = $1`,
        [userId]
      );

      await client.query('DELETE FROM pdpa_consents WHERE user_id = $1', [userId]);
      await client.query('COMMIT');

      await recordAudit(request.currentUser!.id, 'pdpa.erase', 'user', userId, null, { anonymised: true });
      return { erased: true, userId };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  // Admin: Audit log viewer
  app.get('/api/audit-logs', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const pool = getPool();
    const res = await pool.query(
      `SELECT al.id, al.action, al.entity_type, al.entity_id, al.created_at,
              u.display_name AS actor_name
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.actor_user_id
       ORDER BY al.created_at DESC
       LIMIT 100`
    );
    return { logs: res.rows };
  });
}
