import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { QuestionInputSchema } from '@competency/shared';
import { getPool } from '../db/pool.js';
import { requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';
import { csvCell } from '../utils/csv.js';

interface RawQuestionRow {
  id: string;
  tier: 'core' | 'vertical';
  role_id: string | null;
  competency_id: string;
  competency_name: string;
  role_name: string | null;
  level: 1 | 2 | 3;
  type: 'single_best' | 'multiple_select' | 'ordering' | 'written_scenario';
  stem: string;
  options_json: { id: string; text: string }[];
  correct_answer_json: { optionIds?: string[]; orderedIds?: string[] };
  rubric_json: { criterion: string; maxPoints: number; description: string }[] | null;
  rationale: string;
  source_reference: string;
  author_id: string | null;
  reviewer_id: string | null;
  status: 'draft' | 'approved' | 'retired';
  version: number;
  is_ai_drafted: boolean;
  attempts_count: string;
  avg_ratio: string | null;
}

function computeFlagStatus(
  attemptsCount: number,
  pctCorrect: number | null,
  discriminationIndex: number | null
): 'ok' | 'too_easy' | 'too_hard' | 'low_discrimination' | 'ambiguous' | 'insufficient_data' {
  if (attemptsCount < 5 || pctCorrect === null) return 'insufficient_data';
  if (discriminationIndex !== null && discriminationIndex < 0) return 'ambiguous';
  if (discriminationIndex !== null && discriminationIndex < 0.15) return 'low_discrimination';
  if (pctCorrect > 92) return 'too_easy';
  if (pctCorrect < 20) return 'too_hard';
  return 'ok';
}

function escapeCsvField(val: string): string {
  return csvCell(val);
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

export async function registerQuestionRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/questions', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const q = request.query as {
      tier?: string;
      roleId?: string;
      competencyId?: string;
      level?: string;
      type?: string;
      status?: string;
      search?: string;
    };

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (q.tier) {
      params.push(q.tier);
      conditions.push(`qu.tier = $${params.length}`);
    }
    if (q.roleId) {
      params.push(q.roleId);
      conditions.push(`qu.role_id = $${params.length}`);
    }
    if (q.competencyId) {
      params.push(q.competencyId);
      conditions.push(`qu.competency_id = $${params.length}`);
    }
    if (q.level) {
      params.push(Number(q.level));
      conditions.push(`qu.level = $${params.length}`);
    }
    if (q.type) {
      params.push(q.type);
      conditions.push(`qu.type = $${params.length}`);
    }
    if (q.status) {
      params.push(q.status);
      conditions.push(`qu.status = $${params.length}`);
    }
    if (q.search) {
      params.push(`%${q.search.trim()}%`);
      conditions.push(`(qu.stem ILIKE $${params.length} OR qu.rationale ILIKE $${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const pool = getPool();

    const res = await pool.query<RawQuestionRow>(
      `SELECT
         qu.id, qu.tier, qu.role_id, qu.competency_id,
         c.name AS competency_name,
         r.name AS role_name,
         qu.level, qu.type, qu.stem, qu.options_json, qu.correct_answer_json,
         qu.rubric_json, qu.rationale, qu.source_reference,
         qu.author_id, qu.reviewer_id, qu.status, qu.version, qu.is_ai_drafted,
         COALESCE(COUNT(tr.id) FILTER (WHERE tr.points_available > 0), 0)::text AS attempts_count,
         AVG(tr.points_earned / NULLIF(tr.points_available, 0)) FILTER (WHERE tr.points_available > 0) AS avg_ratio
       FROM questions qu
       JOIN competencies c ON c.id = qu.competency_id
       LEFT JOIN roles r ON r.id = qu.role_id
       LEFT JOIN test_responses tr ON tr.question_id = qu.id
       ${whereClause}
       GROUP BY qu.id, c.name, c.display_order, r.name
       ORDER BY qu.tier ASC, c.display_order ASC, qu.level ASC, qu.created_at ASC`,
      params
    );

    const questions = res.rows.map((row) => {
      const attemptsCount = Number(row.attempts_count);
      const pctCorrect = row.avg_ratio !== null ? Math.round(Number(row.avg_ratio) * 1000) / 10 : null;
      const discriminationIndex = null;
      return {
        id: row.id,
        tier: row.tier,
        roleId: row.role_id,
        competencyId: row.competency_id,
        competencyName: row.competency_name,
        roleName: row.role_name,
        level: row.level,
        type: row.type,
        stem: row.stem,
        options: row.options_json,
        correctAnswer: row.correct_answer_json,
        rubric: row.rubric_json,
        rationale: row.rationale,
        sourceReference: row.source_reference,
        authorId: row.author_id,
        reviewerId: row.reviewer_id,
        status: row.status,
        version: row.version,
        isAiDrafted: row.is_ai_drafted,
        itemAnalysis: {
          attemptsCount,
          pctCorrect,
          discriminationIndex,
          flagStatus: computeFlagStatus(attemptsCount, pctCorrect, discriminationIndex)
        }
      };
    });

    return { questions, total: questions.length };
  });

  app.post('/api/questions', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const parsed = QuestionInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid question payload.', details: parsed.error.flatten() });
    }

    const d = parsed.data;
    const pool = getPool();
    const res = await pool.query<{ id: string }>(
      `INSERT INTO questions (
         tier, role_id, competency_id, level, type, stem,
         options_json, correct_answer_json, rubric_json,
         rationale, source_reference, author_id, status, version
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'draft', 1)
       RETURNING id`,
      [
        d.tier,
        d.tier === 'core' ? null : d.roleId,
        d.competencyId,
        d.level,
        d.type,
        d.stem,
        JSON.stringify(d.options),
        JSON.stringify(d.correctAnswer),
        d.rubric ? JSON.stringify(d.rubric) : null,
        d.rationale,
        d.sourceReference,
        request.currentUser!.id
      ]
    );

    const id = res.rows[0].id;
    await recordAudit(request.currentUser!.id, 'question.create', 'question', id, null, d);
    return reply.code(201).send({ id, status: 'draft', version: 1 });
  });

  app.patch('/api/questions/:id', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    const parsed = QuestionInputSchema.partial().safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid question update.', details: parsed.error.flatten() });
    }

    const pool = getPool();
    const existingRes = await pool.query('SELECT * FROM questions WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Question not found.' });
    }
    const existing = existingRes.rows[0];
    const d = parsed.data;

    const updatedRes = await pool.query(
      `UPDATE questions
       SET level = COALESCE($1, level),
           type = COALESCE($2, type),
           stem = COALESCE($3, stem),
           options_json = COALESCE($4, options_json),
           correct_answer_json = COALESCE($5, correct_answer_json),
           rubric_json = COALESCE($6, rubric_json),
           rationale = COALESCE($7, rationale),
           source_reference = COALESCE($8, source_reference),
           version = version + 1,
           updated_at = NOW()
       WHERE id = $9
       RETURNING id, version, status`,
      [
        d.level ?? null,
        d.type ?? null,
        d.stem ?? null,
        d.options ? JSON.stringify(d.options) : null,
        d.correctAnswer ? JSON.stringify(d.correctAnswer) : null,
        d.rubric !== undefined ? (d.rubric ? JSON.stringify(d.rubric) : null) : null,
        d.rationale ?? null,
        d.sourceReference ?? null,
        id
      ]
    );

    await recordAudit(request.currentUser!.id, 'question.update', 'question', id, existing, updatedRes.rows[0]);
    return updatedRes.rows[0];
  });

  app.post('/api/questions/:id/transition', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    if (!z.string().uuid().safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid question ID.' });
    }
    const { status } = (request.body || {}) as { status?: string };
    if (!status || !['draft', 'approved', 'retired'].includes(status)) {
      return reply.code(400).send({ error: 'Status must be draft, approved, or retired.' });
    }

    const pool = getPool();
    const existingRes = await pool.query<{ id: string; status: string; author_id: string | null }>(
      'SELECT id, status, author_id FROM questions WHERE id = $1',
      [id]
    );
    if (existingRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Question not found.' });
    }
    if (status === 'approved' && existingRes.rows[0].author_id === request.currentUser!.id) {
      return reply.code(403).send({ error: 'Question authors cannot approve their own questions.' });
    }

    const updated = await pool.query(
      `UPDATE questions
       SET status = $1,
           reviewer_id = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, status, reviewer_id`,
      [status, request.currentUser!.id, id]
    );

    await recordAudit(
      request.currentUser!.id,
      `question.${status}`,
      'question',
      id,
      existingRes.rows[0],
      updated.rows[0]
    );
    return updated.rows[0];
  });

  app.post('/api/questions/bulk-approve', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const body = (request.body || {}) as { tier?: string; roleId?: string };
    const conditions = [`status = 'draft'`, `(author_id IS NULL OR author_id != $1)`];
    const params: unknown[] = [request.currentUser!.id];

    if (body.tier) {
      params.push(body.tier);
      conditions.push(`tier = $${params.length}`);
    }
    if (body.roleId) {
      params.push(body.roleId);
      conditions.push(`role_id = $${params.length}`);
    }

    const pool = getPool();
    const res = await pool.query<{ id: string }>(
      `UPDATE questions
       SET status = 'approved', reviewer_id = $1, updated_at = NOW()
       WHERE ${conditions.join(' AND ')}
       RETURNING id`,
      params
    );

    await recordAudit(request.currentUser!.id, 'question.bulk_approve', 'question_bank', 'bulk', null, {
      approvedCount: res.rowCount
    });
    return { approvedCount: res.rowCount || 0 };
  });

  app.get('/api/questions/export', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const { format = 'json' } = request.query as { format?: string };
    const pool = getPool();
    const res = await pool.query(
      `SELECT q.id, q.tier, r.slug AS role_slug, c.slug AS competency_slug, q.level, q.type,
              q.stem, q.options_json, q.correct_answer_json, q.rubric_json,
              q.rationale, q.source_reference, q.status, q.version
       FROM questions q
       JOIN competencies c ON c.id = q.competency_id
       LEFT JOIN roles r ON r.id = q.role_id
       ORDER BY q.tier ASC, c.display_order ASC, q.level ASC`
    );

    if (format === 'csv') {
      const headers = [
        'id',
        'tier',
        'role_slug',
        'competency_slug',
        'level',
        'type',
        'stem',
        'options_json',
        'correct_answer_json',
        'rationale',
        'source_reference',
        'status',
        'version'
      ];
      const lines = [headers.join(',')];
      for (const row of res.rows) {
        lines.push(
          [
            row.id,
            row.tier,
            row.role_slug || '',
            row.competency_slug,
            String(row.level),
            row.type,
            escapeCsvField(row.stem),
            escapeCsvField(JSON.stringify(row.options_json)),
            escapeCsvField(JSON.stringify(row.correct_answer_json)),
            escapeCsvField(row.rationale),
            escapeCsvField(row.source_reference || ''),
            row.status,
            String(row.version)
          ].join(',')
        );
      }
      reply.header('Content-Type', 'text/csv; charset=utf-8');
      reply.header('Content-Disposition', 'attachment; filename="question-bank.csv"');
      return lines.join('\n');
    }

    reply.header('Content-Type', 'application/json; charset=utf-8');
    reply.header('Content-Disposition', 'attachment; filename="question-bank.json"');
    return { exportedAt: new Date().toISOString(), questions: res.rows };
  });

  app.post('/api/questions/import', async (request, reply) => {
    if (!requireAnyRole(['sme_reviewer', 'admin'], request, reply)) return;
    const body = request.body as { format?: 'json' | 'csv'; data?: unknown; csvText?: string };
    const pool = getPool();

    const compRows = await pool.query<{ id: string; slug: string; tier: string; role_id: string | null }>(
      'SELECT id, slug, tier, role_id FROM competencies'
    );
    const roleRows = await pool.query<{ id: string; slug: string }>('SELECT id, slug FROM roles');
    const roleBySlug = new Map(roleRows.rows.map((r) => [r.slug, r.id]));

    let items: Record<string, unknown>[] = [];
    if (body.format === 'csv' && typeof body.csvText === 'string') {
      const lines = body.csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        return reply.code(400).send({ error: 'CSV must include header row and at least one data row.' });
      }
      const headers = parseCsvLine(lines[0]);
      for (let i = 1; i < lines.length; i++) {
        const vals = parseCsvLine(lines[i]);
        const obj: Record<string, unknown> = {};
        headers.forEach((h, idx) => {
          obj[h.trim()] = vals[idx] ?? '';
        });
        items.push(obj);
      }
    } else if (Array.isArray(body.data)) {
      items = body.data as Record<string, unknown>[];
    } else {
      return reply.code(400).send({ error: 'Provide either format="json" with data array or format="csv" with csvText.' });
    }

    let importedCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < items.length; i++) {
      const raw = items[i];
      try {
        const tier = raw.tier === 'vertical' ? 'vertical' : 'core';
        const roleId =
          tier === 'vertical'
            ? (typeof raw.roleId === 'string' && raw.roleId) ||
              (typeof raw.role_slug === 'string' ? roleBySlug.get(raw.role_slug) ?? null : null)
            : null;

        let competencyId = typeof raw.competencyId === 'string' ? raw.competencyId : '';
        if (!competencyId && typeof raw.competency_slug === 'string') {
          const match = compRows.rows.find(
            (c) => c.slug === raw.competency_slug && c.tier === tier && c.role_id === roleId
          );
          if (match) competencyId = match.id;
        }

        const options =
          typeof raw.options_json === 'string'
            ? JSON.parse(raw.options_json)
            : raw.options_json || raw.options || [];
        const correctAnswer =
          typeof raw.correct_answer_json === 'string'
            ? JSON.parse(raw.correct_answer_json)
            : raw.correct_answer_json || raw.correctAnswer || {};

        const validated = QuestionInputSchema.parse({
          tier,
          roleId,
          competencyId,
          level: Number(raw.level) as 1 | 2 | 3,
          type: raw.type,
          stem: raw.stem,
          options,
          correctAnswer,
          rationale: raw.rationale || 'Imported draft question.',
          sourceReference: raw.source_reference || raw.sourceReference || ''
        });

        await pool.query(
          `INSERT INTO questions (
             tier, role_id, competency_id, level, type, stem,
             options_json, correct_answer_json, rationale, source_reference,
             author_id, status, version
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'draft', 1)`,
          [
            validated.tier,
            validated.roleId,
            validated.competencyId,
            validated.level,
            validated.type,
            validated.stem,
            JSON.stringify(validated.options),
            JSON.stringify(validated.correctAnswer),
            validated.rationale,
            validated.sourceReference,
            request.currentUser!.id
          ]
        );
        importedCount++;
      } catch (err) {
        errors.push(`Row ${i + 1}: ${err instanceof Error ? err.message : 'Invalid row'}`);
      }
    }

    await recordAudit(request.currentUser!.id, 'question.import', 'question_bank', 'bulk', null, {
      importedCount,
      errorCount: errors.length
    });

    return { importedCount, errors };
  });
}
