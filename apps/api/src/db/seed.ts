import { getPool, closePool } from './pool.js';
import { hashPassword } from '../services/authCrypto.js';
import { loadConfig } from '../config.js';
import { disableExampleOrgAccounts, ensureBootstrapAdmin } from './bootstrap.js';
import { CORE_COMPETENCIES, VERTICAL_ROLES, DEV_USERS } from './seedData.js';
import { DOMAIN_ROLES } from './seedDomainRoles.js';
import { CORE_DRAFT_QUESTIONS } from './seedQuestionsCore.js';
import { FDE_DRAFT_QUESTIONS } from './seedQuestionsFde.js';
import { DATA_ENG_DRAFT_QUESTIONS } from './seedQuestionsDataEng.js';
import { AI_PLATFORM_DRAFT_QUESTIONS } from './seedQuestionsAiPlatform.js';
import { AI_GOV_DRAFT_QUESTIONS } from './seedQuestionsAiGov.js';
import { BIGQUERY_DRAFT_QUESTIONS } from './seedQuestionsBigQuery.js';
import { DATA_GOV_DRAFT_QUESTIONS } from './seedQuestionsDataGov.js';
import { DOMAIN_DRAFT_QUESTIONS } from './seedQuestionsDomain.js';

export async function runSeed(): Promise<void> {
  const config = loadConfig();
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Ensure Framework Version 1 exists
    let fvRes = await client.query<{ id: string }>(
      'SELECT id FROM framework_versions WHERE version_number = 1'
    );
    let frameworkVersionId: string;
    if (fvRes.rows.length === 0) {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO framework_versions (version_number, status, published_at)
         VALUES (1, 'published', NOW())
         RETURNING id`
      );
      frameworkVersionId = inserted.rows[0].id;
    } else {
      frameworkVersionId = fvRes.rows[0].id;
    }

    // 2. Seed Core Competencies & Indicators
    const coreCompIds: Record<string, string> = {};
    for (let i = 0; i < CORE_COMPETENCIES.length; i++) {
      const comp = CORE_COMPETENCIES[i];
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM competencies WHERE tier = 'core' AND role_id IS NULL AND slug = $1`,
        [comp.slug]
      );
      let compId: string;
      if (existing.rows.length === 0) {
        const res = await client.query<{ id: string }>(
          `INSERT INTO competencies (tier, role_id, slug, name, description, weight, display_order)
           VALUES ('core', NULL, $1, $2, $3, $4, $5)
           RETURNING id`,
          [comp.slug, comp.name, comp.description, comp.weight, i + 1]
        );
        compId = res.rows[0].id;
      } else {
        compId = existing.rows[0].id;
      }
      coreCompIds[comp.slug] = compId;

      for (const lvl of [1, 2, 3, 4] as const) {
        await client.query(
          `INSERT INTO behavioural_indicators (competency_id, level, indicator_text)
           VALUES ($1, $2, $3)
           ON CONFLICT (competency_id, level) DO NOTHING`,
          [compId, lvl, comp.indicators[lvl]]
        );
      }
    }

    // 3. Seed Vertical Roles (Digital & Technology + Business Domains)
    const allSeedRoles = [
      ...VERTICAL_ROLES.map((r) => ({ ...r, category: 'Digital & Technology' })),
      ...DOMAIN_ROLES
    ];
    const roleIds: Record<string, string> = {};
    for (const role of allSeedRoles) {
      const existingRole = await client.query<{ id: string }>(
        'SELECT id FROM roles WHERE slug = $1',
        [role.slug]
      );
      let roleId: string;
      if (existingRole.rows.length === 0) {
        const res = await client.query<{ id: string }>(
          `INSERT INTO roles (slug, name, category, description, is_critical)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [role.slug, role.name, role.category, role.description, role.isCritical]
        );
        roleId = res.rows[0].id;
      } else {
        roleId = existingRole.rows[0].id;
      }
      roleIds[role.slug] = roleId;

      // Seed Core targets for this role as DRAFT
      for (const [coreSlug, targetLevel] of Object.entries(role.coreTargets)) {
        const compId = coreCompIds[coreSlug];
        if (!compId) continue;
        await client.query(
          `INSERT INTO role_competency_targets (framework_version_id, role_id, competency_id, target_level, status)
           VALUES ($1, $2, $3, $4, 'draft')
           ON CONFLICT (framework_version_id, role_id, competency_id) DO NOTHING`,
          [frameworkVersionId, roleId, compId, targetLevel]
        );
      }

      // Seed Vertical competencies for this role
      for (let i = 0; i < role.verticalCompetencies.length; i++) {
        const vComp = role.verticalCompetencies[i];
        const existingComp = await client.query<{ id: string }>(
          `SELECT id FROM competencies WHERE tier = 'vertical' AND role_id = $1 AND slug = $2`,
          [roleId, vComp.slug]
        );
        let vCompId: string;
        if (existingComp.rows.length === 0) {
          const res = await client.query<{ id: string }>(
            `INSERT INTO competencies (tier, role_id, slug, name, description, weight, display_order)
             VALUES ('vertical', $1, $2, $3, $4, $5, $6)
             RETURNING id`,
            [roleId, vComp.slug, vComp.name, vComp.description, vComp.weight, i + 1]
          );
          vCompId = res.rows[0].id;
        } else {
          vCompId = existingComp.rows[0].id;
        }

        for (const lvl of [1, 2, 3, 4] as const) {
          await client.query(
            `INSERT INTO behavioural_indicators (competency_id, level, indicator_text)
             VALUES ($1, $2, $3)
             ON CONFLICT (competency_id, level) DO NOTHING`,
            [vCompId, lvl, vComp.indicators[lvl]]
          );
        }

        await client.query(
          `INSERT INTO role_competency_targets (framework_version_id, role_id, competency_id, target_level, status)
           VALUES ($1, $2, $3, $4, 'draft')
           ON CONFLICT (framework_version_id, role_id, competency_id) DO NOTHING`,
          [frameworkVersionId, roleId, vCompId, vComp.targetLevel]
        );
      }
    }

    // 4. Demo data (only when SEED_DEMO_DATA=true in non-production, and only if no users exist yet)
    const userIds: Record<string, string> = {};
    if (config.SEED_DEMO_DATA && config.NODE_ENV !== 'production') {
      if (!config.SEED_DEMO_PASSWORD) {
        throw new Error('SEED_DEMO_PASSWORD is required when SEED_DEMO_DATA=true');
      }
      const existingUsersRes = await client.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM users'
      );
      if (Number(existingUsersRes.rows[0].count) === 0) {
        const defaultPwHash = hashPassword(config.SEED_DEMO_PASSWORD);
        for (const u of DEV_USERS) {
          const primaryId = u.primaryRoleSlug ? roleIds[u.primaryRoleSlug] ?? null : null;
          const secondaryId = u.secondaryRoleSlug ? roleIds[u.secondaryRoleSlug] ?? null : null;
          const res = await client.query<{ id: string }>(
            `INSERT INTO users (email, display_name, staff_code, department_function, primary_role_id, secondary_role_id, password_hash)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            [u.email, u.displayName, u.staffCode, u.departmentFunction, primaryId, secondaryId, defaultPwHash]
          );
          const userId = res.rows[0].id;
          userIds[u.email] = userId;

          for (const role of u.accessRoles) {
            await client.query(
              `INSERT INTO user_access_roles (user_id, access_role)
               VALUES ($1, $2)
               ON CONFLICT (user_id, access_role) DO NOTHING`,
              [userId, role]
            );
          }
        }

        for (const u of DEV_USERS) {
          if (u.managerEmail && userIds[u.managerEmail]) {
            await client.query(
              `UPDATE users SET manager_id = $1 WHERE id = $2 AND manager_id IS NULL`,
              [userIds[u.managerEmail], userIds[u.email]]
            );
          }
        }
      }
    }

    // 5. Seed Draft Question Bank idempotently per role/tier
    const compLookupRes = await client.query<{
      id: string;
      tier: string;
      role_id: string | null;
      slug: string;
    }>('SELECT id, tier, role_id, slug FROM competencies');

    const allDraftGroups = [
      { label: 'Core', roleSlug: null, questions: CORE_DRAFT_QUESTIONS },
      { label: 'FDE', roleSlug: 'forward-deployed-engineer', questions: FDE_DRAFT_QUESTIONS },
      { label: 'Data Engineer', roleSlug: 'data-engineer', questions: DATA_ENG_DRAFT_QUESTIONS },
      { label: 'AI Platform Engineer', roleSlug: 'ai-platform-engineer', questions: AI_PLATFORM_DRAFT_QUESTIONS },
      { label: 'AI Governance', roleSlug: 'ai-governance', questions: AI_GOV_DRAFT_QUESTIONS },
      { label: 'Data Lake Engineer (BigQuery)', roleSlug: 'data-lake-engineer-bigquery', questions: BIGQUERY_DRAFT_QUESTIONS },
      { label: 'Data Governance', roleSlug: 'data-governance', questions: DATA_GOV_DRAFT_QUESTIONS },
      ...DOMAIN_ROLES.map((dr) => ({
        label: dr.name,
        roleSlug: dr.slug,
        questions: DOMAIN_DRAFT_QUESTIONS.filter((q) => q.roleSlug === dr.slug)
      }))
    ];
    const authorId = userIds['mei.ling@example.org'] ?? null;

    for (const grp of allDraftGroups) {
      const grpRoleId = grp.roleSlug ? roleIds[grp.roleSlug] ?? null : null;
      const existingGrpCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM questions WHERE tier = $1 AND role_id IS NOT DISTINCT FROM $2`,
        [grp.roleSlug ? 'vertical' : 'core', grpRoleId]
      );
      if (Number(existingGrpCount.rows[0].count) > 0) continue;

      for (const q of grp.questions) {
        const rId = q.roleSlug ? roleIds[q.roleSlug] ?? null : null;
        const comp = compLookupRes.rows.find(
          (c) => c.tier === q.tier && c.role_id === rId && c.slug === q.competencySlug
        );
        if (!comp) continue;

        await client.query(
          `INSERT INTO questions (
             tier, role_id, competency_id, level, type, stem,
             options_json, correct_answer_json, rubric_json,
             rationale, source_reference, author_id, status, version
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'draft', 1)`,
          [
            q.tier,
            rId,
            comp.id,
            q.level,
            q.type,
            q.stem,
            JSON.stringify(q.options),
            JSON.stringify(q.correctAnswer),
            q.rubric ? JSON.stringify(q.rubric) : null,
            q.rationale,
            q.sourceReference,
            authorId
          ]
        );
      }
      console.log(`Seeded ${grp.questions.length} draft questions for ${grp.label}.`);
    }

    // 6. Seed an initial open demo assessment cycle only when SEED_DEMO_DATA=true in non-production
    if (config.SEED_DEMO_DATA && config.NODE_ENV !== 'production') {
      const existingCycles = await client.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM assessment_cycles'
      );
      if (Number(existingCycles.rows[0].count) === 0) {
        const adminId = userIds['mei.ling@example.org'] ?? null;
        const cycleRes = await client.query<{ id: string }>(
          `INSERT INTO assessment_cycles (name, framework_version_id, starts_at, ends_at, status, created_by)
           VALUES ('2026 H2 D&T Competency Cycle', $1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '60 days', 'open', $2)
           RETURNING id`,
          [frameworkVersionId, adminId]
        );
        const cycleId = cycleRes.rows[0].id;
        await client.query(
          `INSERT INTO assessment_assignments (cycle_id, user_id, primary_role_id, secondary_role_id)
           SELECT $1, id, primary_role_id, secondary_role_id FROM users WHERE is_active = TRUE
           ON CONFLICT (cycle_id, user_id) DO NOTHING`,
          [cycleId]
        );
        console.log('Seeded initial open assessment cycle.');
      }
    }

    await client.query('COMMIT');
    if (config.NODE_ENV === 'production') {
      await disableExampleOrgAccounts();
    }
    await ensureBootstrapAdmin(config);
    console.log('Seed completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runSeed()
    .then(() => closePool())
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
