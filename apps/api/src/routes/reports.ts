import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { NON_PUNITIVE_NOTICE } from '@competency/shared';
import { getPool } from '../db/pool.js';
import { requireAuth } from '../auth.js';

export function computeDivergenceFlag(
  testLevel: number | null,
  selfRating: number | null,
  managerRating: number | null
): boolean {
  const vals = [testLevel, selfRating, managerRating].filter((v): v is number => v !== null);
  if (vals.length < 2) return false;
  return Math.max(...vals) - Math.min(...vals) >= 2;
}

export async function buildIndividualReportData(assignmentId: string) {
  const pool = getPool();
  const assignRes = await pool.query<{
    id: string;
    user_id: string;
    display_name: string;
    department_function: string;
    manager_id: string | null;
    primary_role_id: string | null;
    primary_role_name: string | null;
    secondary_role_id: string | null;
    secondary_role_name: string | null;
    cycle_id: string;
    cycle_name: string;
    framework_version_id: string;
    version_number: number;
  }>(
    `SELECT a.id, a.user_id, u.display_name, u.department_function, u.manager_id,
            a.primary_role_id, r1.name AS primary_role_name,
            a.secondary_role_id, r2.name AS secondary_role_name,
            c.id AS cycle_id, c.name AS cycle_name, c.framework_version_id, fv.version_number
     FROM assessment_assignments a
     JOIN users u ON u.id = a.user_id
     JOIN assessment_cycles c ON c.id = a.cycle_id
     JOIN framework_versions fv ON fv.id = c.framework_version_id
     LEFT JOIN roles r1 ON r1.id = a.primary_role_id
     LEFT JOIN roles r2 ON r2.id = a.secondary_role_id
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
    weight: string;
  }>(
    `SELECT c.id, c.tier, c.role_id, r.name AS role_name, c.name, c.weight
     FROM competencies c
     LEFT JOIN roles r ON r.id = c.role_id
     WHERE c.is_active = TRUE
       AND (c.tier = 'core' OR (c.tier = 'vertical' AND c.role_id = ANY($1::uuid[])))
     ORDER BY c.tier ASC, r.name ASC NULLS FIRST, c.display_order ASC`,
    [roleIds]
  );

  const targetsRes = await pool.query<{ competency_id: string; role_id: string; target_level: number }>(
    `SELECT competency_id, role_id, target_level
     FROM role_competency_targets
     WHERE framework_version_id = $1 AND role_id = ANY($2::uuid[])`,
    [assign.framework_version_id, roleIds]
  );

  const testRes = await pool.query<{
    competency_id: string;
    percentage: string;
    assessed_level: number;
    is_indicative: boolean;
  }>(
    'SELECT competency_id, percentage, assessed_level, is_indicative FROM competency_test_results WHERE assignment_id = $1',
    [assignmentId]
  );
  const testMap = new Map(testRes.rows.map((r) => [r.competency_id, r]));

  const selfRes = await pool.query<{ competency_id: string; rating: number; evidence_note: string }>(
    'SELECT competency_id, rating, evidence_note FROM self_ratings WHERE assignment_id = $1',
    [assignmentId]
  );
  const selfMap = new Map(selfRes.rows.map((r) => [r.competency_id, r]));

  const mgrRes = await pool.query<{ competency_id: string; rating: number; comments: string }>(
    'SELECT competency_id, rating, comments FROM manager_ratings WHERE assignment_id = $1',
    [assignmentId]
  );
  const mgrMap = new Map(mgrRes.rows.map((r) => [r.competency_id, r]));

  const l4Res = await pool.query<{ competency_id: string; status: string }>(
    `SELECT competency_id, status FROM level4_validations WHERE assignment_id = $1 AND status = 'approved'`,
    [assignmentId]
  );
  const l4Approved = new Set(l4Res.rows.map((r) => r.competency_id));

  const writtenRes = await pool.query<{
    stem: string;
    competency_name: string;
    written_text: string | null;
    human_score: string | null;
    human_comments: string | null;
    status: string;
  }>(
    `SELECT q.stem, c.name AS competency_name, tr.written_text,
            we.human_score, we.human_comments, we.status
     FROM test_responses tr
     JOIN test_sessions ts ON ts.id = tr.session_id
     JOIN questions q ON q.id = tr.question_id
     JOIN competencies c ON c.id = q.competency_id
     LEFT JOIN written_evaluations we ON we.response_id = tr.id
     WHERE ts.assignment_id = $1 AND q.type = 'written_scenario' AND ts.status != 'voided'`,
    [assignmentId]
  );

  const rows = compRes.rows.map((c) => {
    const matchingTargets = targetsRes.rows.filter(
      (t) => t.competency_id === c.id && (c.tier === 'core' || t.role_id === c.role_id)
    );
    const targetLevel =
      matchingTargets.length > 0 ? Math.max(...matchingTargets.map((t) => t.target_level)) : 2;

    const t = testMap.get(c.id);
    const s = selfMap.get(c.id);
    const m = mgrMap.get(c.id);

    const testLevel = t ? t.assessed_level : null;
    const selfRating = s ? s.rating : null;
    const managerRating = m ? m.rating : null;
    const isLevel4Validated = l4Approved.has(c.id);

    const effectiveAssessedLevel = isLevel4Validated ? 4 : testLevel;
    const gap = effectiveAssessedLevel !== null ? targetLevel - effectiveAssessedLevel : null;
    const divergenceFlag = computeDivergenceFlag(testLevel, selfRating, managerRating);

    return {
      competencyId: c.id,
      tier: c.tier,
      roleName: c.role_name,
      competencyName: c.name,
      weight: Number(c.weight),
      targetLevel,
      testLevel,
      testPercentage: t ? Number(t.percentage) : null,
      isIndicative: t ? t.is_indicative : true,
      selfRating,
      selfNote: s?.evidence_note || '',
      managerRating,
      managerComments: m?.comments || '',
      isLevel4Validated,
      effectiveAssessedLevel,
      gap,
      divergenceFlag
    };
  });

  const strengths = rows
    .filter((r) => r.gap !== null && r.gap <= 0)
    .sort((a, b) => (a.gap ?? 0) - (b.gap ?? 0))
    .slice(0, 5);

  const topPriorities = rows
    .filter((r) => r.gap !== null && r.gap > 0)
    .sort((a, b) => (b.gap ?? 0) - (a.gap ?? 0) || b.weight - a.weight)
    .slice(0, 3)
    .map((r) => ({
      competencyId: r.competencyId,
      competencyName: r.competencyName,
      tier: r.tier,
      gap: r.gap!,
      targetLevel: r.targetLevel,
      assessedLevel: r.effectiveAssessedLevel!,
      suggestedAction: `Complete targeted practice and peer review for "${r.competencyName}" to progress from Level ${r.effectiveAssessedLevel} to Level ${r.targetLevel}.`
    }));

  return {
    nonPunitiveNotice: NON_PUNITIVE_NOTICE,
    assignmentId: assign.id,
    userId: assign.user_id,
    managerId: assign.manager_id,
    staffName: assign.display_name,
    departmentFunction: assign.department_function,
    primaryRoleName: assign.primary_role_name,
    secondaryRoleName: assign.secondary_role_name,
    cycleName: assign.cycle_name,
    frameworkVersionNumber: assign.version_number,
    rows,
    writtenScenarios: writtenRes.rows.map((w) => ({
      competencyName: w.competency_name,
      stem: w.stem,
      writtenText: w.written_text || '',
      humanScore: w.human_score !== null ? Number(w.human_score) : null,
      humanComments: w.human_comments || '',
      status: w.status || 'pending'
    })),
    strengths,
    topPriorities
  };
}

export function redactSelfRatingsIfBlind<
  T extends {
    rows: {
      selfRating: number | null;
      selfNote: string | null;
      managerRating: number | null;
      divergenceFlag: boolean;
    }[];
  }
>(report: T): T {
  const allMgrRated = report.rows.length > 0 && report.rows.every((r) => r.managerRating !== null);
  if (allMgrRated) return report;
  return {
    ...report,
    rows: report.rows.map((r) => ({
      ...r,
      selfRating: null,
      selfNote: null,
      divergenceFlag: false
    }))
  };
}

export async function registerReportRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/reports/individual/:assignmentId', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { assignmentId } = request.params as { assignmentId: string };
    if (!z.string().uuid().safeParse(assignmentId).success) {
      return reply.code(400).send({ error: 'Invalid assignment ID.' });
    }
    const report = await buildIndividualReportData(assignmentId);
    if (!report) return reply.code(404).send({ error: 'Report not found.' });

    const user = request.currentUser!;
    const isSelf = report.userId === user.id;
    const isDirectManager = user.accessRoles.includes('manager') && report.managerId === user.id;
    const isAdmin = user.accessRoles.includes('admin');

    if (!isSelf && !isDirectManager && !isAdmin) {
      return reply.code(403).send({ error: 'You do not have permission to view this individual report.' });
    }

    if (isDirectManager && !isSelf && !isAdmin) {
      return redactSelfRatingsIfBlind(report);
    }

    return report;
  });

  app.get('/api/reports/my-latest', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const pool = getPool();
    const res = await pool.query<{ id: string }>(
      `SELECT a.id FROM assessment_assignments a
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE a.user_id = $1
       ORDER BY c.starts_at DESC LIMIT 1`,
      [request.currentUser!.id]
    );
    if (res.rows.length === 0) return reply.code(404).send({ error: 'No assessment assignment found.' });
    const report = await buildIndividualReportData(res.rows[0].id);
    return report;
  });
}
