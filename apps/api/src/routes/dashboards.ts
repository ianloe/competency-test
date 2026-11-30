import type { FastifyInstance } from 'fastify';
import { NON_PUNITIVE_NOTICE } from '@competency/shared';
import { getPool } from '../db/pool.js';
import { requireAnyRole } from '../auth.js';

export const SMALL_GROUP_THRESHOLD = 5;

export function applySmallGroupSuppression<T extends Record<string, unknown>>(
  headcount: number,
  metrics: T
): { headcount: number; suppressed: boolean; metrics: T | null } {
  if (headcount < SMALL_GROUP_THRESHOLD) {
    return { headcount, suppressed: true, metrics: null };
  }
  return { headcount, suppressed: false, metrics };
}

export async function buildOrgDashboardData() {
  const pool = getPool();

  // 1. Gaps by department function (suppressed when fewer than 5 respondents)
  const fnRes = await pool.query<{
    department_function: string;
    headcount: string;
    respondents: string;
    avg_level: string | null;
    avg_target: string | null;
  }>(
    `SELECT u.department_function,
            COUNT(DISTINCT a.user_id)::text AS headcount,
            COUNT(DISTINCT CASE WHEN ctr.id IS NOT NULL THEN a.user_id END)::text AS respondents,
            AVG(ctr.assessed_level)::text AS avg_level,
            AVG(COALESCE(rct.target_level, 2))::text AS avg_target
     FROM assessment_assignments a
     JOIN users u ON u.id = a.user_id
     JOIN assessment_cycles c ON c.id = a.cycle_id
     LEFT JOIN competency_test_results ctr ON ctr.assignment_id = a.id
     LEFT JOIN role_competency_targets rct
       ON rct.framework_version_id = c.framework_version_id
       AND rct.role_id = a.primary_role_id
       AND rct.competency_id = ctr.competency_id
     WHERE c.status = 'open'
     GROUP BY u.department_function
     ORDER BY u.department_function ASC`
  );

  const byFunction = fnRes.rows.map((r) => {
    const hc = Number(r.headcount);
    const respCount = Number(r.respondents);
    const avgLvl = r.avg_level !== null ? Math.round(Number(r.avg_level) * 100) / 100 : null;
    const avgTgt = r.avg_target !== null ? Math.round(Number(r.avg_target) * 100) / 100 : null;
    const gap = avgLvl !== null && avgTgt !== null ? Math.round((avgTgt - avgLvl) * 100) / 100 : null;
    const supp = applySmallGroupSuppression(respCount, {
      avgAssessedLevel: avgLvl,
      avgTargetLevel: avgTgt,
      avgGap: gap
    });
    return {
      functionName: r.department_function,
      headcount: hc,
      suppressed: supp.suppressed,
      metrics: supp.metrics
    };
  });

  // 2. Gaps by Role (suppressed when fewer than 5 respondents)
  const roleRes = await pool.query<{
    role_id: string;
    role_name: string;
    is_critical: boolean;
    headcount: string;
    respondents: string;
    avg_level: string | null;
    avg_target: string | null;
  }>(
    `SELECT r.id AS role_id, r.name AS role_name, r.is_critical,
            COUNT(DISTINCT a.user_id)::text AS headcount,
            COUNT(DISTINCT CASE WHEN ctr.id IS NOT NULL THEN a.user_id END)::text AS respondents,
            AVG(ctr.assessed_level)::text AS avg_level,
            AVG(COALESCE(rct.target_level, 2))::text AS avg_target
     FROM roles r
     LEFT JOIN assessment_assignments a ON a.primary_role_id = r.id OR a.secondary_role_id = r.id
     LEFT JOIN assessment_cycles c ON c.id = a.cycle_id AND c.status = 'open'
     LEFT JOIN competency_test_results ctr ON ctr.assignment_id = a.id
     LEFT JOIN role_competency_targets rct
       ON rct.framework_version_id = c.framework_version_id
       AND rct.role_id = r.id
       AND rct.competency_id = ctr.competency_id
     WHERE r.is_active = TRUE
     GROUP BY r.id, r.name, r.is_critical
     ORDER BY r.name ASC`
  );

  const byRole = roleRes.rows.map((r) => {
    const hc = Number(r.headcount);
    const respCount = Number(r.respondents);
    const avgLvl = r.avg_level !== null ? Math.round(Number(r.avg_level) * 100) / 100 : null;
    const avgTgt = r.avg_target !== null ? Math.round(Number(r.avg_target) * 100) / 100 : null;
    const gap = avgLvl !== null && avgTgt !== null ? Math.round((avgTgt - avgLvl) * 100) / 100 : null;
    const supp = applySmallGroupSuppression(respCount, {
      avgAssessedLevel: avgLvl,
      avgTargetLevel: avgTgt,
      avgGap: gap
    });
    return {
      roleId: r.role_id,
      roleName: r.role_name,
      isCritical: r.is_critical,
      headcount: hc,
      suppressed: supp.suppressed,
      metrics: supp.metrics
    };
  });

  // 3. AI Readiness Summary across Core competencies (suppressed if total < 5)
  const coreRes = await pool.query<{
    competency_id: string;
    competency_name: string;
    respondents: string;
    avg_level: string | null;
    pct_meeting_practitioner: string | null;
  }>(
    `SELECT c.id AS competency_id, c.name AS competency_name,
            COUNT(DISTINCT ctr.assignment_id)::text AS respondents,
            AVG(ctr.assessed_level)::text AS avg_level,
            (100.0 * COUNT(*) FILTER (WHERE ctr.assessed_level >= 2) / NULLIF(COUNT(ctr.id), 0))::text AS pct_meeting_practitioner
     FROM competencies c
     LEFT JOIN competency_test_results ctr ON ctr.competency_id = c.id
     WHERE c.tier = 'core' AND c.is_active = TRUE
     GROUP BY c.id, c.name, c.display_order
     ORDER BY c.display_order ASC`
  );

  const aiReadiness = coreRes.rows.map((r) => {
    const hc = Number(r.respondents);
    return {
      competencyId: r.competency_id,
      competencyName: r.competency_name,
      ...applySmallGroupSuppression(hc, {
        avgAssessedLevel: r.avg_level !== null ? Math.round(Number(r.avg_level) * 100) / 100 : null,
        pctPractitionerOrAbove:
          r.pct_meeting_practitioner !== null ? Math.round(Number(r.pct_meeting_practitioner) * 10) / 10 : null
      })
    };
  });

  // 4. Single points of dependency (critical roles with <= 1 active staff assigned)
  const singlePointsOfDependency = byRole
    .filter((r) => r.isCritical && r.headcount <= 1)
    .map((r) => ({
      roleName: r.roleName,
      assignedCount: r.headcount,
      riskNote:
        r.headcount === 0
          ? 'No active staff assigned to this critical role.'
          : 'Only 1 active staff member assigned; single point of dependency risk.'
    }));

  // 5. Trend across cycles (suppressed when fewer than 5 respondents)
  const trendRes = await pool.query<{
    cycle_id: string;
    cycle_name: string;
    starts_at: string;
    participants: string;
    respondents: string;
    avg_level: string | null;
  }>(
    `SELECT c.id AS cycle_id, c.name AS cycle_name, c.starts_at,
            COUNT(DISTINCT a.user_id)::text AS participants,
            COUNT(DISTINCT CASE WHEN ctr.id IS NOT NULL THEN a.user_id END)::text AS respondents,
            AVG(ctr.assessed_level)::text AS avg_level
     FROM assessment_cycles c
     LEFT JOIN assessment_assignments a ON a.cycle_id = c.id
     LEFT JOIN competency_test_results ctr ON ctr.assignment_id = a.id
     GROUP BY c.id, c.name, c.starts_at
     ORDER BY c.starts_at ASC`
  );

  const cycleTrends = trendRes.rows.map((t) => {
    const hc = Number(t.participants);
    const respCount = Number(t.respondents);
    const supp = applySmallGroupSuppression(respCount, {
      avgAssessedLevel: t.avg_level !== null ? Math.round(Number(t.avg_level) * 100) / 100 : null
    });
    return {
      cycleId: t.cycle_id,
      cycleName: t.cycle_name,
      startsAt: t.starts_at,
      headcount: hc,
      suppressed: supp.suppressed,
      metrics: supp.metrics
    };
  });

  return {
    nonPunitiveNotice: NON_PUNITIVE_NOTICE,
    smallGroupThreshold: SMALL_GROUP_THRESHOLD,
    byFunction,
    byRole,
    aiReadiness,
    singlePointsOfDependency,
    cycleTrends
  };
}

export async function registerDashboardRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/dashboards/team', async (request, reply) => {
    if (!requireAnyRole(['manager', 'admin'], request, reply)) return;
    const pool = getPool();
    const isAdmin = request.currentUser!.accessRoles.includes('admin');

    const teamMembersRes = await pool.query<{
      user_id: string;
      primary_role_id: string | null;
      secondary_role_id: string | null;
    }>(
      `SELECT u.id AS user_id, a.primary_role_id, a.secondary_role_id
       FROM assessment_assignments a
       JOIN users u ON u.id = a.user_id
       JOIN assessment_cycles c ON c.id = a.cycle_id
       WHERE c.status = 'open' AND ($1::boolean OR u.manager_id = $2)`,
      [isAdmin, request.currentUser!.id]
    );

    const teamSize = teamMembersRes.rows.length;

    const compRes = await pool.query<{
      competency_id: string;
      competency_name: string;
      tier: string;
      respondents: string;
      avg_level: string | null;
      avg_target: string | null;
    }>(
      `SELECT c.id AS competency_id, c.name AS competency_name, c.tier,
              COUNT(DISTINCT ctr.assignment_id)::text AS respondents,
              AVG(ctr.assessed_level)::text AS avg_level,
              AVG(COALESCE(rct.target_level, 2))::text AS avg_target
       FROM competencies c
       LEFT JOIN competency_test_results ctr ON ctr.competency_id = c.id
       LEFT JOIN assessment_assignments a ON a.id = ctr.assignment_id
       LEFT JOIN users u ON u.id = a.user_id
       LEFT JOIN assessment_cycles cy ON cy.id = a.cycle_id
       LEFT JOIN role_competency_targets rct
         ON rct.framework_version_id = cy.framework_version_id
         AND rct.role_id = a.primary_role_id
         AND rct.competency_id = c.id
       WHERE c.is_active = TRUE AND ($1::boolean OR u.manager_id = $2 OR ctr.id IS NULL)
       GROUP BY c.id, c.name, c.tier, c.display_order
       ORDER BY c.tier ASC, c.display_order ASC`,
      [isAdmin, request.currentUser!.id]
    );

    const heatmap = compRes.rows.map((r) => {
      const respCount = Number(r.respondents);
      const avgLvl = r.avg_level !== null ? Math.round(Number(r.avg_level) * 100) / 100 : null;
      const avgTgt = r.avg_target !== null ? Math.round(Number(r.avg_target) * 100) / 100 : null;
      const gap = avgLvl !== null && avgTgt !== null ? Math.round((avgTgt - avgLvl) * 100) / 100 : null;
      return {
        competencyId: r.competency_id,
        competencyName: r.competency_name,
        tier: r.tier,
        ...applySmallGroupSuppression(teamSize < SMALL_GROUP_THRESHOLD ? teamSize : respCount, {
          avgAssessedLevel: avgLvl,
          avgTargetLevel: avgTgt,
          avgGap: gap
        })
      };
    });

    const critRolesRes = await pool.query<{ id: string; name: string }>(
      'SELECT id, name FROM roles WHERE is_critical = TRUE AND is_active = TRUE ORDER BY name ASC'
    );
    const criticalRoleCoverage = critRolesRes.rows.map((cr) => {
      const count = teamMembersRes.rows.filter(
        (m) => m.primary_role_id === cr.id || m.secondary_role_id === cr.id
      ).length;
      return {
        roleId: cr.id,
        roleName: cr.name,
        coveredCount: teamSize < SMALL_GROUP_THRESHOLD ? null : count,
        suppressed: teamSize < SMALL_GROUP_THRESHOLD
      };
    });

    return {
      nonPunitiveNotice: NON_PUNITIVE_NOTICE,
      teamSize,
      suppressed: teamSize < SMALL_GROUP_THRESHOLD,
      smallGroupThreshold: SMALL_GROUP_THRESHOLD,
      heatmap,
      criticalRoleCoverage
    };
  });

  app.get('/api/dashboards/org', async (request, reply) => {
    if (!requireAnyRole(['leadership', 'admin'], request, reply)) return;
    return buildOrgDashboardData();
  });
}
