import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getPool } from '../db/pool.js';
import { requireAuth, requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';

const RatingEntrySchema = z.object({
  competencyId: z.string().uuid(),
  rating: z.number().int().min(0).max(4),
  note: z.string().max(2000).default(''),
  level4Evidence: z.string().max(3000).optional()
});

const SubmitRatingsSchema = z.object({
  assignmentId: z.string().uuid(),
  entries: z.array(RatingEntrySchema).min(1)
});

async function getAssignmentCompetencies(assignmentId: string) {
  const pool = getPool();
  const assignRes = await pool.query<{
    id: string;
    user_id: string;
    primary_role_id: string | null;
    secondary_role_id: string | null;
    manager_id: string | null;
    display_name: string;
  }>(
    `SELECT a.id, a.user_id, a.primary_role_id, a.secondary_role_id, u.manager_id, u.display_name
     FROM assessment_assignments a
     JOIN users u ON u.id = a.user_id
     WHERE a.id = $1`,
    [assignmentId]
  );
  if (assignRes.rows.length === 0) return null;
  const assign = assignRes.rows[0];

  const roleIds = [assign.primary_role_id, assign.secondary_role_id].filter((x): x is string => Boolean(x));

  const compRes = await pool.query<{
    id: string;
    tier: 'core' | 'vertical';
    role_id: string | null;
    role_name: string | null;
    name: string;
    description: string;
  }>(
    `SELECT c.id, c.tier, c.role_id, r.name AS role_name, c.name, c.description
     FROM competencies c
     LEFT JOIN roles r ON r.id = c.role_id
     WHERE c.is_active = TRUE
       AND (c.tier = 'core' OR (c.tier = 'vertical' AND c.role_id = ANY($1::uuid[])))
     ORDER BY c.tier ASC, r.name ASC NULLS FIRST, c.display_order ASC`,
    [roleIds]
  );

  const indRes = await pool.query<{
    competency_id: string;
    level: number;
    indicator_text: string;
  }>('SELECT competency_id, level, indicator_text FROM behavioural_indicators ORDER BY level ASC');

  const indMap = new Map<string, { level: number; indicatorText: string }[]>();
  for (const row of indRes.rows) {
    const arr = indMap.get(row.competency_id) || [];
    arr.push({ level: row.level, indicatorText: row.indicator_text });
    indMap.set(row.competency_id, arr);
  }

  return {
    assignment: assign,
    competencies: compRes.rows.map((c) => ({
      id: c.id,
      tier: c.tier,
      roleId: c.role_id,
      roleName: c.role_name,
      name: c.name,
      description: c.description,
      indicators: indMap.get(c.id) || []
    }))
  };
}

export async function registerRatingRoutes(app: FastifyInstance): Promise<void> {
  // Staff self-rating view
  app.get('/api/ratings/self', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const pool = getPool();
    const assignRes = await pool.query<{ id: string }>(
      `SELECT a.id FROM assessment_assignments a
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE a.user_id = $1 AND c.status = 'open'
       ORDER BY c.starts_at DESC LIMIT 1`,
      [request.currentUser!.id]
    );
    if (assignRes.rows.length === 0) {
      return { assignmentId: null, competencies: [], ratings: [] };
    }
    const assignmentId = assignRes.rows[0].id;
    const ctx = await getAssignmentCompetencies(assignmentId);
    if (!ctx) return { assignmentId: null, competencies: [], ratings: [] };

    const ratingsRes = await pool.query<{
      competency_id: string;
      rating: number;
      evidence_note: string;
      submitted_at: string;
    }>('SELECT competency_id, rating, evidence_note, submitted_at FROM self_ratings WHERE assignment_id = $1', [
      assignmentId
    ]);

    const l4Res = await pool.query<{ competency_id: string; evidence_summary: string; status: string }>(
      'SELECT competency_id, evidence_summary, status FROM level4_validations WHERE assignment_id = $1',
      [assignmentId]
    );

    return {
      assignmentId,
      competencies: ctx.competencies,
      ratings: ratingsRes.rows.map((r) => ({
        competencyId: r.competency_id,
        rating: r.rating,
        evidenceNote: r.evidence_note,
        submittedAt: r.submitted_at
      })),
      level4Requests: l4Res.rows.map((l) => ({
        competencyId: l.competency_id,
        evidenceSummary: l.evidence_summary,
        status: l.status
      }))
    };
  });

  app.put('/api/ratings/self', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const parsed = SubmitRatingsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid self-rating payload.' });
    }

    const { assignmentId, entries } = parsed.data;
    const pool = getPool();
    const assignRes = await pool.query<{ user_id: string }>(
      'SELECT user_id FROM assessment_assignments WHERE id = $1',
      [assignmentId]
    );
    if (assignRes.rows.length === 0) return reply.code(404).send({ error: 'Assignment not found.' });
    if (assignRes.rows[0].user_id !== request.currentUser!.id) {
      return reply.code(403).send({ error: 'Access denied.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const e of entries) {
        await client.query(
          `INSERT INTO self_ratings (assignment_id, competency_id, rating, evidence_note, submitted_at)
           VALUES ($1, $2, $3, $4, NOW())
           ON CONFLICT (assignment_id, competency_id)
           DO UPDATE SET rating = EXCLUDED.rating, evidence_note = EXCLUDED.evidence_note, submitted_at = NOW()`,
          [assignmentId, e.competencyId, e.rating, e.note]
        );

        if (e.rating === 4) {
          const summary =
            e.level4Evidence?.trim() ||
            e.note?.trim() ||
            'Self-assessed at Level 4 (pending evidence review)';
          await client.query(
            `INSERT INTO level4_validations (assignment_id, competency_id, evidence_summary, status)
             VALUES ($1, $2, $3, 'pending')
             ON CONFLICT (assignment_id, competency_id)
             DO UPDATE SET evidence_summary = EXCLUDED.evidence_summary`,
            [assignmentId, e.competencyId, summary]
          );
        }
      }
      await client.query('COMMIT');
      return { saved: true, count: entries.length };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  // Manager: list direct reports
  app.get('/api/ratings/manager/reports', async (request, reply) => {
    if (!requireAnyRole(['manager', 'admin'], request, reply)) return;
    const pool = getPool();
    const isAdmin = request.currentUser!.accessRoles.includes('admin');

    const res = await pool.query<{
      assignment_id: string;
      user_id: string;
      display_name: string;
      department_function: string;
      primary_role_name: string | null;
      secondary_role_name: string | null;
      cycle_name: string;
      manager_rated_count: string;
      self_rated_count: string;
    }>(
      `SELECT a.id AS assignment_id, u.id AS user_id, u.display_name, u.department_function,
              r1.name AS primary_role_name, r2.name AS secondary_role_name, c.name AS cycle_name,
              (SELECT COUNT(*) FROM manager_ratings mr WHERE mr.assignment_id = a.id)::text AS manager_rated_count,
              (SELECT COUNT(*) FROM self_ratings sr WHERE sr.assignment_id = a.id)::text AS self_rated_count
       FROM assessment_assignments a
       JOIN users u ON u.id = a.user_id
       JOIN assessment_cycles c ON c.id = a.cycle_id
       LEFT JOIN roles r1 ON r1.id = a.primary_role_id
       LEFT JOIN roles r2 ON r2.id = a.secondary_role_id
       WHERE c.status = 'open' AND ($1::boolean OR u.manager_id = $2)
       ORDER BY u.display_name ASC`,
      [isAdmin, request.currentUser!.id]
    );

    return {
      reports: res.rows.map((r) => ({
        assignmentId: r.assignment_id,
        userId: r.user_id,
        displayName: r.display_name,
        departmentFunction: r.department_function,
        primaryRoleName: r.primary_role_name,
        secondaryRoleName: r.secondary_role_name,
        cycleName: r.cycle_name,
        managerSubmitted: Number(r.manager_rated_count) > 0,
        selfSubmitted: Number(r.self_rated_count) > 0
      }))
    };
  });

  // Manager: get direct report rating form (blind to self-rating until manager submits!)
  app.get('/api/ratings/manager/:assignmentId', async (request, reply) => {
    if (!requireAnyRole(['manager', 'admin'], request, reply)) return;
    const { assignmentId } = request.params as { assignmentId: string };
    if (!z.string().uuid().safeParse(assignmentId).success) {
      return reply.code(400).send({ error: 'Invalid assignment ID.' });
    }
    const ctx = await getAssignmentCompetencies(assignmentId);
    if (!ctx) return reply.code(404).send({ error: 'Assignment not found.' });

    const isAdmin = request.currentUser!.accessRoles.includes('admin');
    if (!isAdmin && ctx.assignment.manager_id !== request.currentUser!.id) {
      return reply.code(403).send({ error: 'You can only rate your direct reports.' });
    }

    const pool = getPool();
    const mgrRes = await pool.query<{
      competency_id: string;
      rating: number;
      comments: string;
      submitted_at: string;
    }>('SELECT competency_id, rating, comments, submitted_at FROM manager_ratings WHERE assignment_id = $1', [
      assignmentId
    ]);

    const ratedCompIds = new Set(mgrRes.rows.map((m) => m.competency_id));
    const managerSubmitted =
      ctx.competencies.length > 0 && ctx.competencies.every((c) => ratedCompIds.has(c.id));

    // Blind rule: only expose self-ratings AFTER manager has submitted their own ratings
    let selfRatings: { competencyId: string; rating: number; evidenceNote: string }[] = [];
    if (managerSubmitted) {
      const srRes = await pool.query<{ competency_id: string; rating: number; evidence_note: string }>(
        'SELECT competency_id, rating, evidence_note FROM self_ratings WHERE assignment_id = $1',
        [assignmentId]
      );
      selfRatings = srRes.rows.map((s) => ({
        competencyId: s.competency_id,
        rating: s.rating,
        evidenceNote: s.evidence_note
      }));
    }

    const l4Res = await pool.query<{
      id: string;
      competency_id: string;
      evidence_summary: string;
      manager_approved_at: string | null;
      status: string;
    }>(
      'SELECT id, competency_id, evidence_summary, manager_approved_at, status FROM level4_validations WHERE assignment_id = $1',
      [assignmentId]
    );

    return {
      staffName: ctx.assignment.display_name,
      managerSubmitted,
      competencies: ctx.competencies,
      managerRatings: mgrRes.rows.map((m) => ({
        competencyId: m.competency_id,
        rating: m.rating,
        comments: m.comments,
        submittedAt: m.submitted_at
      })),
      selfRatings,
      level4Requests: l4Res.rows.map((l) => ({
        id: l.id,
        competencyId: l.competency_id,
        evidenceSummary: l.evidence_summary,
        managerApproved: Boolean(l.manager_approved_at),
        status: l.status
      }))
    };
  });

  app.put('/api/ratings/manager/:assignmentId', async (request, reply) => {
    if (!requireAnyRole(['manager', 'admin'], request, reply)) return;
    const { assignmentId } = request.params as { assignmentId: string };
    const parsed = SubmitRatingsSchema.safeParse({ ...(request.body as object), assignmentId });
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid manager rating payload.' });
    }

    const pool = getPool();
    const assignRes = await pool.query<{ manager_id: string | null }>(
      `SELECT u.manager_id FROM assessment_assignments a JOIN users u ON u.id = a.user_id WHERE a.id = $1`,
      [assignmentId]
    );
    if (assignRes.rows.length === 0) return reply.code(404).send({ error: 'Assignment not found.' });
    const isAdmin = request.currentUser!.accessRoles.includes('admin');
    if (!isAdmin && assignRes.rows[0].manager_id !== request.currentUser!.id) {
      return reply.code(403).send({ error: 'You can only rate your direct reports.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const e of parsed.data.entries) {
        await client.query(
          `INSERT INTO manager_ratings (assignment_id, competency_id, manager_id, rating, comments, submitted_at)
           VALUES ($1, $2, $3, $4, $5, NOW())
           ON CONFLICT (assignment_id, competency_id)
           DO UPDATE SET manager_id = EXCLUDED.manager_id, rating = EXCLUDED.rating, comments = EXCLUDED.comments, submitted_at = NOW()`,
          [assignmentId, e.competencyId, request.currentUser!.id, e.rating, e.note]
        );
      }
      await client.query('COMMIT');
      await recordAudit(request.currentUser!.id, 'manager_rating.submit', 'assignment', assignmentId, null, {
        count: parsed.data.entries.length
      });
      return { saved: true };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  // Manager or SME Reviewer sign-off on Level 4 validation
  app.post('/api/evaluations/level4/:id/approve', async (request, reply) => {
    if (!requireAnyRole(['manager', 'sme_reviewer', 'admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid Level 4 validation ID.' });
    }
    const parsed = z
      .object({
        decision: z.enum(['approved', 'rejected']),
        notes: z.string().max(2000).optional().default('')
      })
      .strict()
      .safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid sign-off payload.' });
    }
    const { decision, notes } = parsed.data;
    const pool = getPool();

    const rowRes = await pool.query<{
      id: string;
      assignment_id: string;
      competency_id: string;
      status: string;
      manager_id: string | null;
      manager_approved_at: string | null;
      reviewer_id: string | null;
      reviewer_approved_at: string | null;
      staff_user_id: string;
      staff_manager_id: string | null;
    }>(
      `SELECT l4.id, l4.assignment_id, l4.competency_id, l4.status,
              l4.manager_id, l4.manager_approved_at,
              l4.reviewer_id, l4.reviewer_approved_at,
              a.user_id AS staff_user_id,
              u.manager_id AS staff_manager_id
       FROM level4_validations l4
       JOIN assessment_assignments a ON a.id = l4.assignment_id
       JOIN users u ON u.id = a.user_id
       WHERE l4.id = $1`,
      [id]
    );
    if (rowRes.rows.length === 0) return reply.code(404).send({ error: 'Level 4 validation not found.' });
    const row = rowRes.rows[0];

    const actor = request.currentUser!;
    if (row.staff_user_id === actor.id) {
      return reply.code(403).send({ error: 'You cannot approve or reject your own Level 4 validation.' });
    }

    const roles = actor.accessRoles;
    const isDirectManager = roles.includes('manager') && row.staff_manager_id === actor.id;
    const isReviewer = roles.includes('sme_reviewer') || roles.includes('admin');
    if (!isDirectManager && !isReviewer) {
      return reply.code(403).send({ error: 'Only the direct manager or an SME reviewer/admin may sign off.' });
    }

    if (decision === 'rejected') {
      await pool.query(
        `UPDATE level4_validations SET status = 'rejected', decision_notes = $1 WHERE id = $2`,
        [notes, id]
      );
      await recordAudit(actor.id, 'level4.validate', 'level4_validation', id, row, { status: 'rejected' });
      return { status: 'rejected' };
    }

    let mgrAt = row.manager_approved_at;
    let mgrId = row.manager_id;
    let revAt = row.reviewer_approved_at;
    let revId = row.reviewer_id;

    let signedOff = false;
    if (isDirectManager && !mgrAt && revId !== actor.id) {
      mgrAt = new Date().toISOString();
      mgrId = actor.id;
      signedOff = true;
    } else if (isReviewer && !revAt && mgrId !== actor.id) {
      revAt = new Date().toISOString();
      revId = actor.id;
      signedOff = true;
    }

    if (!signedOff) {
      return reply.code(403).send({
        error: 'The same user cannot provide both manager and reviewer sign-off, or your side is already approved.'
      });
    }

    const newStatus = mgrAt && revAt ? 'approved' : 'pending';
    await pool.query(
      `UPDATE level4_validations
       SET manager_id = $1, manager_approved_at = $2,
           reviewer_id = $3, reviewer_approved_at = $4,
           status = $5, decision_notes = $6
       WHERE id = $7`,
      [mgrId, mgrAt, revId, revAt, newStatus, notes, id]
    );

    await recordAudit(actor.id, 'level4.validate', 'level4_validation', id, row, {
      status: newStatus
    });
    return { status: newStatus, managerApproved: Boolean(mgrAt), reviewerApproved: Boolean(revAt) };
  });

  // SME Reviewer / Admin: Level 4 validation queue
  app.get('/api/evaluations/level4', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const pool = getPool();
    const res = await pool.query<{
      id: string;
      assignment_id: string;
      competency_id: string;
      competency_name: string;
      role_name: string | null;
      staff_name: string;
      staff_email: string;
      evidence_summary: string;
      manager_approved_at: string | null;
      reviewer_approved_at: string | null;
      manager_id: string | null;
      status: string;
      decision_notes: string | null;
    }>(
      `SELECT l4.id, l4.assignment_id, l4.competency_id,
              c.name AS competency_name, r.name AS role_name,
              u.display_name AS staff_name, u.email AS staff_email,
              l4.evidence_summary, l4.manager_approved_at, l4.reviewer_approved_at,
              l4.manager_id, l4.status, l4.decision_notes
       FROM level4_validations l4
       JOIN assessment_assignments a ON a.id = l4.assignment_id
       JOIN assessment_cycles cy ON cy.id = a.cycle_id
       JOIN users u ON u.id = a.user_id
       JOIN competencies c ON c.id = l4.competency_id
       LEFT JOIN roles r ON r.id = c.role_id
       WHERE a.user_id != $1 AND cy.status = 'open'
       ORDER BY l4.status ASC, u.display_name ASC, c.name ASC`,
      [request.currentUser!.id]
    );

    return {
      items: res.rows.map((row) => ({
        id: row.id,
        assignmentId: row.assignment_id,
        competencyId: row.competency_id,
        competencyName: row.competency_name,
        roleName: row.role_name,
        staffName: row.staff_name,
        staffEmail: row.staff_email,
        evidenceSummary: row.evidence_summary,
        managerApproved: Boolean(row.manager_approved_at),
        reviewerApproved: Boolean(row.reviewer_approved_at),
        signedByMeAsManager: row.manager_id === request.currentUser!.id,
        status: row.status,
        decisionNotes: row.decision_notes || ''
      }))
    };
  });

  // SME Reviewer: written scenario marking queue
  app.get('/api/evaluations/written', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const pool = getPool();
    const res = await pool.query(
      `SELECT we.id AS eval_id, tr.id AS response_id, tr.written_text,
              q.stem, q.rubric_json, c.name AS competency_name, r.name AS role_name,
              we.ai_proposed_score, we.ai_proposed_rationale, we.ai_model_used,
              we.human_score, we.human_comments, we.status, we.reviewed_at
       FROM written_evaluations we
       JOIN test_responses tr ON tr.id = we.response_id
       JOIN test_sessions ts ON ts.id = tr.session_id
       JOIN assessment_assignments a ON a.id = ts.assignment_id
       JOIN questions q ON q.id = tr.question_id
       JOIN competencies c ON c.id = q.competency_id
       LEFT JOIN roles r ON r.id = q.role_id
       WHERE a.user_id != $1 AND ts.status != 'voided'
       ORDER BY we.status ASC, tr.updated_at DESC`,
      [request.currentUser!.id]
    );

    return {
      items: res.rows.map((row) => ({
        evalId: row.eval_id,
        responseId: row.response_id,
        writtenText: row.written_text,
        stem: row.stem,
        rubric: row.rubric_json || [],
        competencyName: row.competency_name,
        roleName: row.role_name,
        aiProposedScore: row.ai_proposed_score !== null ? Number(row.ai_proposed_score) : null,
        aiProposedRationale: row.ai_proposed_rationale,
        aiModelUsed: row.ai_model_used,
        humanScore: row.human_score !== null ? Number(row.human_score) : null,
        humanComments: row.human_comments,
        status: row.status,
        reviewedAt: row.reviewed_at
      }))
    };
  });

  app.post('/api/evaluations/written/:responseId/score', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const { responseId } = request.params as { responseId: string };
    if (!z.string().uuid().safeParse(responseId).success) {
      return reply.code(400).send({ error: 'Invalid response ID.' });
    }
    const { humanScore, humanComments = '' } = (request.body || {}) as {
      humanScore?: number;
      humanComments?: string;
    };
    if (typeof humanScore !== 'number' || humanScore < 0 || humanScore > 10) {
      return reply.code(400).send({ error: 'Human score must be between 0 and 10.' });
    }

    const pool = getPool();
    const existingRes = await pool.query(
      `SELECT we.*, a.user_id AS candidate_user_id
       FROM written_evaluations we
       JOIN test_responses tr ON tr.id = we.response_id
       JOIN test_sessions ts ON ts.id = tr.session_id
       JOIN assessment_assignments a ON a.id = ts.assignment_id
       WHERE we.response_id = $1`,
      [responseId]
    );
    if (existingRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Written evaluation record not found.' });
    }
    const existing = existingRes.rows[0];
    if (existing.candidate_user_id === request.currentUser!.id) {
      return reply.code(403).send({ error: 'You cannot mark your own written response.' });
    }
    const nextStatus =
      existing.ai_proposed_score !== null && Number(existing.ai_proposed_score) !== humanScore
        ? 'overridden'
        : 'confirmed';

    await pool.query(
      `UPDATE written_evaluations
       SET human_score = $1, human_comments = $2, reviewer_id = $3, status = $4, reviewed_at = NOW()
       WHERE response_id = $5`,
      [humanScore, humanComments, request.currentUser!.id, nextStatus, responseId]
    );

    await recordAudit(request.currentUser!.id, 'written.score', 'written_evaluation', responseId, existing, {
      humanScore,
      status: nextStatus
    });
    return { status: nextStatus, humanScore };
  });
}
