import fs from 'node:fs';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getPool } from '../db/pool.js';
import { requireAuth, requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';

function tryUnlinkExportFile(filePath: string | null): void {
  if (!filePath) return;
  try {
    const baseDir = path.resolve(process.env.EXPORT_STORAGE_DIR || path.resolve(process.cwd(), 'data/exports'));
    const resolved = path.resolve(filePath);
    if (resolved.startsWith(baseDir + path.sep) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Ignore filesystem errors during cleanup
  }
}

export async function enforceDataRetention(): Promise<{
  expiredCyclesPurged: number;
  expiredExportsPurged: number;
  expiredSessionsPurged: number;
}> {
  const pool = getPool();
  const defaultDays = Math.max(1, Number(process.env.DEFAULT_RETENTION_DAYS || 730));

  const expiredCyclesRes = await pool.query<{ id: string }>(
    `SELECT id FROM assessment_cycles
     WHERE status = 'closed' AND ends_at + (retention_days || ' days')::interval < NOW()`
  );
  const cycleIds = expiredCyclesRes.rows.map((r) => r.id);

  if (cycleIds.length > 0) {
    await pool.query(
      `DELETE FROM self_ratings sr
       USING assessment_assignments a
       WHERE sr.assignment_id = a.id AND a.cycle_id = ANY($1::uuid[])`,
      [cycleIds]
    );
    await pool.query(
      `DELETE FROM manager_ratings mr
       USING assessment_assignments a
       WHERE mr.assignment_id = a.id AND a.cycle_id = ANY($1::uuid[])`,
      [cycleIds]
    );
    await pool.query(
      `DELETE FROM level4_validations l4
       USING assessment_assignments a
       WHERE l4.assignment_id = a.id AND a.cycle_id = ANY($1::uuid[])`,
      [cycleIds]
    );
    await pool.query(
      `DELETE FROM competency_test_results ctr
       USING assessment_assignments a
       WHERE ctr.assignment_id = a.id AND a.cycle_id = ANY($1::uuid[])`,
      [cycleIds]
    );
    await pool.query(
      `DELETE FROM test_sessions ts
       USING assessment_assignments a
       WHERE ts.assignment_id = a.id AND a.cycle_id = ANY($1::uuid[])`,
      [cycleIds]
    );
  }

  const oldExports = await pool.query<{ id: string; file_path: string | null }>(
    `SELECT id, file_path FROM export_jobs
     WHERE created_at + ($1 || ' days')::interval < NOW()`,
    [defaultDays]
  );
  for (const job of oldExports.rows) {
    tryUnlinkExportFile(job.file_path);
  }
  if (oldExports.rows.length > 0) {
    await pool.query(`DELETE FROM export_jobs WHERE id = ANY($1::uuid[])`, [
      oldExports.rows.map((r) => r.id)
    ]);
  }

  const sessDel = await pool.query(`DELETE FROM auth_sessions WHERE expires_at < NOW()`);
  await pool.query(`DELETE FROM auth_challenges WHERE expires_at < NOW()`);

  return {
    expiredCyclesPurged: cycleIds.length,
    expiredExportsPurged: oldExports.rows.length,
    expiredSessionsPurged: sessDel.rowCount ?? 0
  };
}

export async function registerGovernanceRoutes(app: FastifyInstance): Promise<void> {
  // PDPA: Export own personal data
  app.get('/api/pdpa/my-data', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const userId = request.currentUser!.id;
    const pool = getPool();

    const [
      profileRes,
      consentsRes,
      selfRes,
      mgrRes,
      resultsRes,
      sessionsRes,
      responsesRes,
      writtenEvalRes,
      l4Res,
      exportJobsRes
    ] = await Promise.all([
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
      ),
      pool.query(
        `SELECT ts.id, ts.tier, ts.status, ts.started_at, ts.submitted_at
         FROM test_sessions ts
         JOIN assessment_assignments a ON a.id = ts.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT tr.question_id, tr.written_text, tr.points_earned, tr.points_available, tr.answered_at
         FROM test_responses tr
         JOIN test_sessions ts ON ts.id = tr.session_id
         JOIN assessment_assignments a ON a.id = ts.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT we.human_score, we.human_comments, we.status, we.reviewed_at
         FROM written_evaluations we
         JOIN test_responses tr ON tr.id = we.response_id
         JOIN test_sessions ts ON ts.id = tr.session_id
         JOIN assessment_assignments a ON a.id = ts.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT l4.competency_id, l4.evidence_summary, l4.status, l4.decision_notes
         FROM level4_validations l4
         JOIN assessment_assignments a ON a.id = l4.assignment_id
         WHERE a.user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT id, export_type, status, created_at
         FROM export_jobs
         WHERE requested_by = $1`,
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
      competencyTestResults: resultsRes.rows,
      testSessions: sessionsRes.rows,
      testResponses: responsesRes.rows,
      writtenEvaluations: writtenEvalRes.rows,
      level4Validations: l4Res.rows,
      exportJobs: exportJobsRes.rows
    };
  });

  // PDPA: Erase / anonymise personal data
  app.post('/api/pdpa/delete', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const parsed = z
      .object({ targetUserId: z.string().uuid().optional() })
      .strict()
      .safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid PDPA erasure payload.' });
    }
    const { targetUserId } = parsed.data;
    const isAdmin = request.currentUser!.accessRoles.includes('admin');
    const userId = targetUserId && isAdmin ? targetUserId : request.currentUser!.id;

    if (targetUserId && targetUserId !== request.currentUser!.id && !isAdmin) {
      return reply.code(403).send({ error: 'Only administrators can erase another user\'s data.' });
    }

    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const assignIdsRes = await client.query<{ id: string }>(
        'SELECT id FROM assessment_assignments WHERE user_id = $1',
        [userId]
      );
      const assignIds = assignIdsRes.rows.map((r) => r.id);

      const exportJobsRes = await client.query<{ id: string; file_path: string | null }>(
        `SELECT id, file_path FROM export_jobs
         WHERE requested_by = $1
            OR (scope_json->>'assignmentId' = ANY($2::text[]))`,
        [userId, assignIds]
      );
      for (const job of exportJobsRes.rows) {
        tryUnlinkExportFile(job.file_path);
      }
      if (exportJobsRes.rows.length > 0) {
        await client.query(`DELETE FROM export_jobs WHERE id = ANY($1::uuid[])`, [
          exportJobsRes.rows.map((j) => j.id)
        ]);
      }

      await client.query(
        `UPDATE users
         SET display_name = 'Anonymised User',
             email = $1,
             staff_code = NULL,
             password_hash = NULL,
             totp_secret = NULL,
             totp_enabled = FALSE,
             manager_id = NULL,
             primary_role_id = NULL,
             secondary_role_id = NULL,
             is_active = FALSE,
             is_anonymised = TRUE,
             updated_at = NOW()
         WHERE id = $2`,
        [`anonymised-${userId}@deleted.local`, userId]
      );

      await client.query('DELETE FROM auth_sessions WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM auth_challenges WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM webauthn_credentials WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM user_access_roles WHERE user_id = $1', [userId]);

      await client.query(
        `UPDATE written_evaluations we
         SET human_comments = '', ai_proposed_rationale = ''
         FROM test_responses tr
         JOIN test_sessions ts ON ts.id = tr.session_id
         JOIN assessment_assignments a ON a.id = ts.assignment_id
         WHERE we.response_id = tr.id AND a.user_id = $1`,
        [userId]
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

      await client.query(
        `UPDATE audit_logs
         SET before_json = NULL, after_json = '{"anonymised":true}'::jsonb
         WHERE entity_type = 'user' AND entity_id = $1`,
        [userId]
      );

      await client.query('DELETE FROM pdpa_consents WHERE user_id = $1', [userId]);
      await client.query('COMMIT');

      if (userId === request.currentUser!.id) {
        reply.header('Set-Cookie', 'dt_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
      }

      await recordAudit(request.currentUser!.id, 'pdpa.erase', 'user', userId, null, { anonymised: true });
      return { erased: true, userId };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  // Admin: Enforce data retention policy
  app.post('/api/admin/retention/run', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const summary = await enforceDataRetention();
    await recordAudit(request.currentUser!.id, 'pdpa.retention_run', 'system', 'retention', null, summary);
    return summary;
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
