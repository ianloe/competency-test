import crypto from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { NON_PUNITIVE_NOTICE } from '@competency/shared';
import { getPool } from '../db/pool.js';
import { requireAuth, requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';
import {
  scoreObjectiveQuestion,
  mapPercentageToLevel,
  isSessionExpired,
  type ScoringThresholds
} from '../scoring.js';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SessionQuestionEntry {
  questionId: string;
  optionOrder: string[];
  optionAliases?: Record<string, string>;
}

const StartSessionSchema = z.object({
  assignmentId: z.string().uuid(),
  tier: z.enum(['core', 'vertical']),
  roleId: z.string().uuid().nullable().default(null)
});

const SaveResponseSchema = z.object({
  questionId: z.string().uuid(),
  selectedAnswer: z
    .object({
      optionIds: z.array(z.string()).optional(),
      orderedIds: z.array(z.string()).optional()
    })
    .nullable()
    .optional(),
  writtenText: z.string().max(15000).nullable().optional(),
  isFlagged: z.boolean().optional()
});

async function buildSanitizedSessionPayload(sessionId: string) {
  const pool = getPool();
  const sessRes = await pool.query<{
    id: string;
    assignment_id: string;
    tier: 'core' | 'vertical';
    role_id: string | null;
    status: string;
    question_order_json: SessionQuestionEntry[];
    started_at: string;
    expires_at: string;
    submitted_at: string | null;
  }>('SELECT * FROM test_sessions WHERE id = $1', [sessionId]);

  const sess = sessRes.rows[0];
  const entries = sess.question_order_json;
  const qIds = entries.map((e) => e.questionId);

  const qRes =
    qIds.length > 0
      ? await pool.query<{
          id: string;
          competency_id: string;
          competency_name: string;
          level: number;
          type: string;
          stem: string;
          options_json: { id: string; text: string }[];
        }>(
          `SELECT q.id, q.competency_id, c.name AS competency_name, q.level, q.type, q.stem, q.options_json
           FROM questions q
           JOIN competencies c ON c.id = q.competency_id
           WHERE q.id = ANY($1::uuid[])`,
          [qIds]
        )
      : { rows: [] };

  const qMap = new Map(qRes.rows.map((r) => [r.id, r]));

  const respRes = await pool.query<{
    question_id: string;
    selected_answer_json: { optionIds?: string[]; orderedIds?: string[] } | null;
    written_text: string | null;
    is_flagged: boolean;
  }>(
    'SELECT question_id, selected_answer_json, written_text, is_flagged FROM test_responses WHERE session_id = $1',
    [sessionId]
  );
  const respMap = new Map(respRes.rows.map((r) => [r.question_id, r]));

  // IMPORTANT: Never include correct_answer_json, rationale, or rubric answers here
  const questions = entries
    .map((entry, index) => {
      const q = qMap.get(entry.questionId);
      if (!q) return null;
      const optMap = new Map(q.options_json.map((o) => [o.id, o]));
      const aliases = entry.optionAliases || {};
      const realToAlias = new Map<string, string>();
      for (const [alias, realId] of Object.entries(aliases)) {
        realToAlias.set(realId, alias);
      }

      const orderedOptions = entry.optionOrder
        .map((oid) => {
          const realId = aliases[oid] ?? oid;
          const opt = optMap.get(realId);
          return opt ? { id: oid, text: opt.text } : undefined;
        })
        .filter((o): o is { id: string; text: string } => Boolean(o));

      const saved = respMap.get(q.id);
      let savedAnswer = saved?.selected_answer_json ?? null;
      if (savedAnswer && Object.keys(aliases).length > 0) {
        savedAnswer = {
          ...(savedAnswer.optionIds
            ? { optionIds: savedAnswer.optionIds.map((rid) => realToAlias.get(rid) ?? rid) }
            : {}),
          ...(savedAnswer.orderedIds
            ? { orderedIds: savedAnswer.orderedIds.map((rid) => realToAlias.get(rid) ?? rid) }
            : {})
        };
      }

      return {
        index: index + 1,
        id: q.id,
        competencyId: q.competency_id,
        competencyName: q.competency_name,
        level: q.level,
        type: q.type,
        stem: q.stem,
        options: orderedOptions,
        savedAnswer,
        writtenText: saved?.written_text ?? '',
        isFlagged: saved?.is_flagged ?? false
      };
    })
    .filter(Boolean);

  const remainingSeconds = Math.max(
    0,
    Math.floor((new Date(sess.expires_at).getTime() - Date.now()) / 1000)
  );

  return {
    session: {
      id: sess.id,
      assignmentId: sess.assignment_id,
      tier: sess.tier,
      roleId: sess.role_id,
      status: sess.status,
      startedAt: sess.started_at,
      expiresAt: sess.expires_at,
      submittedAt: sess.submitted_at,
      remainingSeconds
    },
    questions
  };
}

async function scoreAndFinalizeSession(sessionId: string): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const sessRes = await client.query<{
      id: string;
      assignment_id: string;
      status: string;
      framework_version_id: string;
      question_order_json: SessionQuestionEntry[];
    }>('SELECT * FROM test_sessions WHERE id = $1 FOR UPDATE', [sessionId]);

    if (sessRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return;
    }
    const sess = sessRes.rows[0];
    if (sess.status === 'submitted' || sess.status === 'voided') {
      await client.query('COMMIT');
      return;
    }

    const fvRes = await client.query<{ scoring_thresholds_json: ScoringThresholds }>(
      'SELECT scoring_thresholds_json FROM framework_versions WHERE id = $1',
      [sess.framework_version_id]
    );
    const thresholds = fvRes.rows[0]?.scoring_thresholds_json || {
      level1MinPct: 40,
      level2MinPct: 60,
      level3MinPct: 80
    };

    const qIds = sess.question_order_json.map((e) => e.questionId);
    const qRes = await client.query<{
      id: string;
      competency_id: string;
      level: 1 | 2 | 3;
      type: 'single_best' | 'multiple_select' | 'ordering' | 'written_scenario';
      options_json: { id: string; text: string }[];
      correct_answer_json: { optionIds?: string[]; orderedIds?: string[] };
    }>(
      `SELECT id, competency_id, level, type, options_json, correct_answer_json
       FROM questions WHERE id = ANY($1::uuid[])`,
      [qIds]
    );

    const respRes = await client.query<{
      id: string;
      question_id: string;
      selected_answer_json: { optionIds?: string[]; orderedIds?: string[] } | null;
      written_text: string | null;
    }>('SELECT id, question_id, selected_answer_json, written_text FROM test_responses WHERE session_id = $1', [
      sessionId
    ]);
    const respByQ = new Map(respRes.rows.map((r) => [r.question_id, r]));

    const compTotals = new Map<string, { earned: number; available: number }>();

    for (const q of qRes.rows) {
      const resp = respByQ.get(q.id);
      if (q.type === 'written_scenario') {
        // Ensure a response row exists and queue for human evaluation
        let respId = resp?.id;
        if (!respId) {
          const ins = await client.query<{ id: string }>(
            `INSERT INTO test_responses (session_id, question_id, written_text, points_earned, points_available)
             VALUES ($1, $2, '', 0, 0)
             RETURNING id`,
            [sessionId, q.id]
          );
          respId = ins.rows[0].id;
        }
        await client.query(
          `INSERT INTO written_evaluations (response_id, status)
           VALUES ($1, 'pending')
           ON CONFLICT (response_id) DO NOTHING`,
          [respId]
        );
        continue;
      }

      const { pointsEarned, pointsAvailable } = scoreObjectiveQuestion(
        {
          level: q.level,
          type: q.type,
          optionsCount: q.options_json.length,
          correctAnswer: q.correct_answer_json
        },
        resp?.selected_answer_json
      );

      await client.query(
        `INSERT INTO test_responses (session_id, question_id, selected_answer_json, points_earned, points_available)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (session_id, question_id)
         DO UPDATE SET points_earned = EXCLUDED.points_earned, points_available = EXCLUDED.points_available`,
        [sessionId, q.id, resp?.selected_answer_json ? JSON.stringify(resp.selected_answer_json) : null, pointsEarned, pointsAvailable]
      );

      const cur = compTotals.get(q.competency_id) || { earned: 0, available: 0 };
      cur.earned += pointsEarned;
      cur.available += pointsAvailable;
      compTotals.set(q.competency_id, cur);
    }

    for (const [competencyId, tot] of compTotals.entries()) {
      const pct = tot.available > 0 ? Math.round((tot.earned / tot.available) * 10000) / 100 : 0;
      const level = mapPercentageToLevel(pct, thresholds);

      await client.query(
        `INSERT INTO competency_test_results (
           assignment_id, competency_id, points_earned, points_available,
           percentage, assessed_level, is_indicative, framework_version_id, computed_at
         ) VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7, NOW())
         ON CONFLICT (assignment_id, competency_id)
         DO UPDATE SET points_earned = EXCLUDED.points_earned,
                       points_available = EXCLUDED.points_available,
                       percentage = EXCLUDED.percentage,
                       assessed_level = EXCLUDED.assessed_level,
                       framework_version_id = EXCLUDED.framework_version_id,
                       computed_at = NOW()`,
        [sess.assignment_id, competencyId, tot.earned, tot.available, pct, level, sess.framework_version_id]
      );
    }

    await client.query(
      `UPDATE test_sessions SET status = 'submitted', submitted_at = NOW() WHERE id = $1`,
      [sessionId]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function registerAssessmentRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/assessments/hub', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const pool = getPool();
    const user = request.currentUser!;

    const consentRes = await pool.query<{ consented_at: string; policy_version: string }>(
      `SELECT consented_at, policy_version FROM pdpa_consents
       WHERE user_id = $1 ORDER BY consented_at DESC LIMIT 1`,
      [user.id]
    );

    const assignRes = await pool.query<{
      assignment_id: string;
      cycle_id: string;
      cycle_name: string;
      starts_at: string;
      ends_at: string;
      cycle_status: string;
      primary_role_id: string | null;
      primary_role_name: string | null;
      secondary_role_id: string | null;
      secondary_role_name: string | null;
      assignment_status: string;
    }>(
      `SELECT a.id AS assignment_id, c.id AS cycle_id, c.name AS cycle_name,
              c.starts_at, c.ends_at, c.status AS cycle_status,
              a.primary_role_id, r1.name AS primary_role_name,
              a.secondary_role_id, r2.name AS secondary_role_name,
              a.status AS assignment_status
       FROM assessment_assignments a
       JOIN assessment_cycles c ON c.id = a.cycle_id
       LEFT JOIN roles r1 ON r1.id = a.primary_role_id
       LEFT JOIN roles r2 ON r2.id = a.secondary_role_id
       WHERE a.user_id = $1 AND c.status = 'open'
       ORDER BY c.starts_at DESC`,
      [user.id]
    );

    const sessionsRes = await pool.query<{
      id: string;
      assignment_id: string;
      tier: 'core' | 'vertical';
      role_id: string | null;
      status: string;
      started_at: string;
      expires_at: string;
      submitted_at: string | null;
    }>(
      `SELECT ts.id, ts.assignment_id, ts.tier, ts.role_id, ts.status, ts.started_at, ts.expires_at, ts.submitted_at
       FROM test_sessions ts
       JOIN assessment_assignments a ON a.id = ts.assignment_id
       WHERE a.user_id = $1 AND ts.status != 'voided'
       ORDER BY ts.started_at DESC`,
      [user.id]
    );

    return {
      nonPunitiveNotice: NON_PUNITIVE_NOTICE,
      hasConsented: consentRes.rows.length > 0,
      latestConsent: consentRes.rows[0] || null,
      assignments: assignRes.rows.map((a) => ({
        assignmentId: a.assignment_id,
        cycleId: a.cycle_id,
        cycleName: a.cycle_name,
        startsAt: a.starts_at,
        endsAt: a.ends_at,
        primaryRoleId: a.primary_role_id,
        primaryRoleName: a.primary_role_name,
        secondaryRoleId: a.secondary_role_id,
        secondaryRoleName: a.secondary_role_name,
        status: a.assignment_status,
        sessions: sessionsRes.rows
          .filter((s) => s.assignment_id === a.assignment_id)
          .map((s) => ({
            id: s.id,
            tier: s.tier,
            roleId: s.role_id,
            status: s.status,
            startedAt: s.started_at,
            expiresAt: s.expires_at,
            submittedAt: s.submitted_at
          }))
      }))
    };
  });

  app.post('/api/assessments/consent', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const pool = getPool();
    await pool.query(
      `INSERT INTO pdpa_consents (user_id, policy_version, purpose_acknowledged)
       VALUES ($1, '2026-v1', TRUE)`,
      [request.currentUser!.id]
    );
    return { consented: true };
  });

  app.post('/api/assessments/cycles', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const body = (request.body || {}) as { name?: string; startsAt?: string; endsAt?: string };
    const pool = getPool();
    const fvRes = await pool.query<{ id: string }>(
      'SELECT id FROM framework_versions ORDER BY version_number DESC LIMIT 1'
    );
    if (fvRes.rows.length === 0) {
      return reply.code(400).send({ error: 'No framework version available.' });
    }
    const name = body.name || `Cycle ${new Date().toISOString().slice(0, 10)}`;
    const startsAt = body.startsAt || new Date().toISOString();
    const endsAt = body.endsAt || new Date(Date.now() + 30 * 86400 * 1000).toISOString();

    const cycleRes = await pool.query<{ id: string }>(
      `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status, created_by)
       VALUES ($1, $2, $3, $4, 'open', $5)
       RETURNING id`,
      [name, fvRes.rows[0].id, startsAt, endsAt, request.currentUser!.id]
    );
    const cycleId = cycleRes.rows[0].id;

    await pool.query(
      `INSERT INTO assessment_assignments (cycle_id, user_id, primary_role_id, secondary_role_id)
       SELECT $1, id, primary_role_id, secondary_role_id FROM users WHERE is_active = TRUE
       ON CONFLICT (cycle_id, user_id) DO NOTHING`,
      [cycleId]
    );

    await recordAudit(request.currentUser!.id, 'cycle.create', 'assessment_cycle', cycleId, null, { name });
    return reply.code(201).send({ id: cycleId, name, status: 'open' });
  });

  app.post('/api/assessments/sessions/start', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const parsed = StartSessionSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid session start request.' });
    }
    const { assignmentId, tier, roleId } = parsed.data;
    const userId = request.currentUser!.id;
    const pool = getPool();

    const consentRes = await pool.query('SELECT id FROM pdpa_consents WHERE user_id = $1 LIMIT 1', [userId]);
    if (consentRes.rows.length === 0) {
      return reply.code(403).send({ error: 'You must acknowledge the PDPA and development-purpose notice before starting.' });
    }

    const assignRes = await pool.query<{
      id: string;
      user_id: string;
      primary_role_id: string | null;
      secondary_role_id: string | null;
      framework_version_id: string;
      cycle_status: string;
    }>(
      `SELECT a.id, a.user_id, a.primary_role_id, a.secondary_role_id, c.framework_version_id, c.status AS cycle_status
       FROM assessment_assignments a
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE a.id = $1`,
      [assignmentId]
    );

    if (assignRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Assessment assignment not found.' });
    }
    const assignment = assignRes.rows[0];
    if (assignment.user_id !== userId) {
      return reply.code(403).send({ error: 'You cannot start another person\'s assessment.' });
    }
    if (assignment.cycle_status !== 'open') {
      return reply.code(403).send({ error: 'This assessment cycle is not currently open.' });
    }

    if (tier === 'vertical') {
      if (!roleId || (roleId !== assignment.primary_role_id && roleId !== assignment.secondary_role_id)) {
        return reply.code(403).send({ error: 'Requested role is not assigned to you.' });
      }
    }

    // Resume existing session if already created (and has optionAliases)
    const existingSess = await pool.query<{
      id: string;
      status: string;
      expires_at: string;
      question_order_json: SessionQuestionEntry[];
    }>(
      `SELECT id, status, expires_at, question_order_json FROM test_sessions
       WHERE assignment_id = $1 AND tier = $2 AND role_id IS NOT DISTINCT FROM $3 AND status != 'voided'`,
      [assignmentId, tier, tier === 'core' ? null : roleId]
    );
    if (existingSess.rows.length > 0) {
      const s = existingSess.rows[0];
      if (s.status === 'submitted') {
        return reply.code(409).send({ error: 'This assessment section has already been submitted.' });
      }
      if (s.status === 'in_progress' && isSessionExpired(new Date(s.expires_at))) {
        await scoreAndFinalizeSession(s.id);
        return reply.code(409).send({ error: 'This assessment section has expired and been submitted.' });
      }
      const hasLegacyEntries = s.question_order_json.some(
        (e) => e.optionOrder.length > 0 && !e.optionAliases
      );
      if (hasLegacyEntries) {
        await pool.query(`UPDATE test_sessions SET status = 'voided' WHERE id = $1`, [s.id]);
      } else {
        return buildSanitizedSessionPayload(s.id);
      }
    }

    // Select ONLY APPROVED questions
    const compRes = await pool.query<{ id: string; name: string }>(
      `SELECT id, name FROM competencies
       WHERE tier = $1 AND role_id IS NOT DISTINCT FROM $2 AND is_active = TRUE
       ORDER BY display_order ASC`,
      [tier, tier === 'core' ? null : roleId]
    );

    const selectedEntries: SessionQuestionEntry[] = [];
    for (const comp of compRes.rows) {
      const qRes = await pool.query<{
        id: string;
        level: 1 | 2 | 3;
        options_json: { id: string; text: string }[];
      }>(
        `SELECT id, level, options_json FROM questions
         WHERE competency_id = $1 AND status = 'approved' AND type != 'written_scenario'`,
        [comp.id]
      );

      const l1 = shuffleArray(qRes.rows.filter((q) => q.level === 1));
      const l2 = shuffleArray(qRes.rows.filter((q) => q.level === 2));
      const l3 = shuffleArray(qRes.rows.filter((q) => q.level === 3));

      if (l1.length < 2 || l2.length < 2 || l3.length < 1) {
        return reply.code(400).send({
          error: `Insufficient approved questions for competency "${comp.name}". At least 2 Level 1, 2 Level 2 and 1 Level 3 approved questions are required.`
        });
      }

      for (const q of [...l1.slice(0, 2), ...l2.slice(0, 2), ...l3.slice(0, 1)]) {
        const shuffledRealIds = shuffleArray(q.options_json.map((o) => o.id));
        const optionAliases: Record<string, string> = {};
        const optionOrder: string[] = [];
        for (const realId of shuffledRealIds) {
          const alias = crypto.randomBytes(6).toString('hex');
          optionAliases[alias] = realId;
          optionOrder.push(alias);
        }
        selectedEntries.push({
          questionId: q.id,
          optionOrder,
          optionAliases
        });
      }
    }

    let finalEntries = shuffleArray(selectedEntries);

    if (tier === 'vertical') {
      const writtenRes = await pool.query<{ id: string }>(
        `SELECT id FROM questions
         WHERE tier = 'vertical' AND role_id = $1 AND type = 'written_scenario' AND status = 'approved'`,
        [roleId]
      );
      if (writtenRes.rows.length < 2) {
        return reply.code(400).send({
          error: 'At least 2 approved written work scenarios are required for this vertical role.'
        });
      }
      const pickedWritten = shuffleArray(writtenRes.rows).slice(0, 2);
      for (const w of pickedWritten) {
        finalEntries.push({ questionId: w.id, optionOrder: [] });
      }
    }

    const durationMinutes = tier === 'core' ? 45 : 60;
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);

    let sessionId: string;
    try {
      const insRes = await pool.query<{ id: string }>(
        `INSERT INTO test_sessions (
           assignment_id, tier, role_id, status, question_order_json, expires_at, framework_version_id
         ) VALUES ($1, $2, $3, 'in_progress', $4, $5, $6)
         RETURNING id`,
        [
          assignmentId,
          tier,
          tier === 'core' ? null : roleId,
          JSON.stringify(finalEntries),
          expiresAt.toISOString(),
          assignment.framework_version_id
        ]
      );
      sessionId = insRes.rows[0].id;
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        const raceRes = await pool.query<{ id: string }>(
          `SELECT id FROM test_sessions
           WHERE assignment_id = $1 AND tier = $2 AND role_id IS NOT DISTINCT FROM $3 AND status != 'voided'
           LIMIT 1`,
          [assignmentId, tier, tier === 'core' ? null : roleId]
        );
        if (raceRes.rows.length > 0) {
          return buildSanitizedSessionPayload(raceRes.rows[0].id);
        }
      }
      throw err;
    }

    await pool.query(
      `UPDATE assessment_assignments SET status = 'in_progress' WHERE id = $1 AND status = 'not_started'`,
      [assignmentId]
    );

    return buildSanitizedSessionPayload(sessionId);
  });

  app.get('/api/assessments/sessions/:id', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { id } = request.params as { id: string };
    const pool = getPool();
    const res = await pool.query<{ user_id: string; status: string; expires_at: string }>(
      `SELECT a.user_id, ts.status, ts.expires_at
       FROM test_sessions ts
       JOIN assessment_assignments a ON a.id = ts.assignment_id
       WHERE ts.id = $1`,
      [id]
    );
    if (res.rows.length === 0) return reply.code(404).send({ error: 'Session not found.' });
    if (res.rows[0].user_id !== request.currentUser!.id) {
      return reply.code(403).send({ error: 'Access denied.' });
    }

    if (res.rows[0].status === 'in_progress' && isSessionExpired(new Date(res.rows[0].expires_at))) {
      await scoreAndFinalizeSession(id);
    }

    return buildSanitizedSessionPayload(id);
  });

  app.put('/api/assessments/sessions/:id/response', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid session ID.' });
    }
    const parsed = SaveResponseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid response payload.' });
    }

    const pool = getPool();
    const sessRes = await pool.query<{
      user_id: string;
      status: string;
      expires_at: string;
      cycle_status: string;
      question_order_json: SessionQuestionEntry[];
    }>(
      `SELECT a.user_id, ts.status, ts.expires_at, c.status AS cycle_status, ts.question_order_json
       FROM test_sessions ts
       JOIN assessment_assignments a ON a.id = ts.assignment_id
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE ts.id = $1`,
      [id]
    );
    if (sessRes.rows.length === 0) return reply.code(404).send({ error: 'Session not found.' });

    const sess = sessRes.rows[0];
    if (sess.user_id !== request.currentUser!.id) {
      return reply.code(403).send({ error: 'Access denied.' });
    }
    if (sess.cycle_status !== 'open') {
      return reply.code(403).send({ error: 'This assessment cycle is closed.' });
    }
    if (sess.status !== 'in_progress') {
      return reply.code(403).send({ error: 'Session is already closed.' });
    }
    if (isSessionExpired(new Date(sess.expires_at))) {
      await scoreAndFinalizeSession(id);
      return reply.code(403).send({ error: 'Time limit exceeded; your saved answers have been submitted.' });
    }

    const { questionId, selectedAnswer, writtenText, isFlagged } = parsed.data;
    const entry = sess.question_order_json.find((e) => e.questionId === questionId);
    if (!entry) {
      return reply.code(400).send({ error: 'Question does not belong to this session.' });
    }

    let mappedAnswer = selectedAnswer ?? null;
    if (selectedAnswer && (selectedAnswer.optionIds || selectedAnswer.orderedIds)) {
      const aliases = entry.optionAliases;
      if (!aliases) {
        return reply.code(400).send({ error: 'Session options must be refreshed.' });
      }
      const mapIds = (ids: string[] | undefined): string[] | undefined => {
        if (!ids) return undefined;
        if (new Set(ids).size !== ids.length) {
          throw new Error('DUPLICATE_ALIAS');
        }
        return ids.map((idAlias) => {
          if (!Object.prototype.hasOwnProperty.call(aliases, idAlias)) {
            throw new Error('UNKNOWN_ALIAS');
          }
          return aliases[idAlias];
        });
      };

      try {
        mappedAnswer = {
          ...(selectedAnswer.optionIds ? { optionIds: mapIds(selectedAnswer.optionIds) } : {}),
          ...(selectedAnswer.orderedIds ? { orderedIds: mapIds(selectedAnswer.orderedIds) } : {})
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '';
        return reply.code(400).send({
          error: msg === 'DUPLICATE_ALIAS' ? 'Duplicate option ID submitted.' : 'Unknown option ID submitted.'
        });
      }
    }

    await pool.query(
      `INSERT INTO test_responses (
         session_id, question_id, selected_answer_json, written_text, is_flagged, answered_at, updated_at
       ) VALUES ($1, $2, $3, $4, COALESCE($5, FALSE), NOW(), NOW())
       ON CONFLICT (session_id, question_id)
       DO UPDATE SET
         selected_answer_json = CASE WHEN $6::boolean THEN EXCLUDED.selected_answer_json ELSE test_responses.selected_answer_json END,
         written_text = CASE WHEN $7::boolean THEN EXCLUDED.written_text ELSE test_responses.written_text END,
         is_flagged = COALESCE($5, test_responses.is_flagged),
         answered_at = NOW(),
         updated_at = NOW()`,
      [
        id,
        questionId,
        mappedAnswer ? JSON.stringify(mappedAnswer) : null,
        writtenText ?? null,
        isFlagged ?? null,
        selectedAnswer !== undefined,
        writtenText !== undefined
      ]
    );

    return { saved: true, updatedAt: new Date().toISOString() };
  });

  app.post('/api/assessments/sessions/:id/submit', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid session ID.' });
    }
    const pool = getPool();

    const sessRes = await pool.query<{
      user_id: string;
      assignment_id: string;
      status: string;
      cycle_status: string;
    }>(
      `SELECT a.user_id, ts.assignment_id, ts.status, c.status AS cycle_status
       FROM test_sessions ts
       JOIN assessment_assignments a ON a.id = ts.assignment_id
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE ts.id = $1`,
      [id]
    );
    if (sessRes.rows.length === 0) return reply.code(404).send({ error: 'Session not found.' });
    if (sessRes.rows[0].user_id !== request.currentUser!.id) {
      return reply.code(403).send({ error: 'Access denied.' });
    }
    if (sessRes.rows[0].cycle_status !== 'open') {
      return reply.code(403).send({ error: 'This assessment cycle is closed.' });
    }
    if (sessRes.rows[0].status === 'voided') {
      return reply.code(409).send({ error: 'Session has been voided.' });
    }

    await scoreAndFinalizeSession(id);
    return { submitted: true, sessionId: id };
  });
}
