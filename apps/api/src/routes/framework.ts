import type { FastifyInstance } from 'fastify';
import {
  NON_PUNITIVE_NOTICE,
  PROFICIENCY_LEVELS,
  RoleInputSchema,
  CompetencyInputSchema,
  TargetLevelUpdateSchema,
  ScoringThresholdsSchema
} from '@competency/shared';
import { getPool } from '../db/pool.js';
import { requireAuth, requireAnyRole } from '../auth.js';

async function recordAudit(
  actorUserId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  beforeJson: unknown,
  afterJson: unknown
): Promise<void> {
  const pool = getPool();
  await pool.query(
    `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, before_json, after_json)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      actorUserId,
      action,
      entityType,
      entityId,
      beforeJson ? JSON.stringify(beforeJson) : null,
      afterJson ? JSON.stringify(afterJson) : null
    ]
  );
}

export async function registerFrameworkRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/framework', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const pool = getPool();

    const fvRes = await pool.query<{
      id: string;
      version_number: number;
      status: string;
      scoring_thresholds_json: { level1MinPct: number; level2MinPct: number; level3MinPct: number };
      published_at: string | null;
    }>(
      `SELECT id, version_number, status, scoring_thresholds_json, published_at
       FROM framework_versions
       ORDER BY version_number DESC
       LIMIT 1`
    );

    const activeVersion = fvRes.rows[0] || null;

    const rolesRes = await pool.query<{
      id: string;
      slug: string;
      name: string;
      category: string;
      description: string;
      is_critical: boolean;
      is_active: boolean;
    }>('SELECT id, slug, name, category, description, is_critical, is_active FROM roles ORDER BY category ASC, name ASC');

    const compRes = await pool.query<{
      id: string;
      tier: 'core' | 'vertical';
      role_id: string | null;
      slug: string;
      name: string;
      description: string;
      weight: string;
      display_order: number;
      is_active: boolean;
    }>(
      `SELECT id, tier, role_id, slug, name, description, weight, display_order, is_active
       FROM competencies
       ORDER BY tier ASC, display_order ASC, name ASC`
    );

    const indRes = await pool.query<{
      id: string;
      competency_id: string;
      level: 1 | 2 | 3 | 4;
      indicator_text: string;
    }>('SELECT id, competency_id, level, indicator_text FROM behavioural_indicators ORDER BY level ASC');

    const indicatorsByComp = new Map<string, typeof indRes.rows>();
    for (const row of indRes.rows) {
      const list = indicatorsByComp.get(row.competency_id) || [];
      list.push(row);
      indicatorsByComp.set(row.competency_id, list);
    }

    const targetsRes = activeVersion
      ? await pool.query<{
          id: string;
          framework_version_id: string;
          role_id: string;
          competency_id: string;
          target_level: number;
          status: 'draft' | 'approved';
        }>(
          `SELECT id, framework_version_id, role_id, competency_id, target_level, status
           FROM role_competency_targets
           WHERE framework_version_id = $1`,
          [activeVersion.id]
        )
      : { rows: [] };

    return {
      nonPunitiveNotice: NON_PUNITIVE_NOTICE,
      proficiencyLevels: PROFICIENCY_LEVELS,
      frameworkVersion: activeVersion
        ? {
            id: activeVersion.id,
            versionNumber: activeVersion.version_number,
            status: activeVersion.status,
            scoringThresholds: activeVersion.scoring_thresholds_json,
            publishedAt: activeVersion.published_at
          }
        : null,
      roles: rolesRes.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        category: r.category,
        description: r.description,
        isCritical: r.is_critical,
        isActive: r.is_active
      })),
      competencies: compRes.rows.map((c) => ({
        id: c.id,
        tier: c.tier,
        roleId: c.role_id,
        slug: c.slug,
        name: c.name,
        description: c.description,
        weight: Number(c.weight),
        displayOrder: c.display_order,
        isActive: c.is_active,
        indicators: (indicatorsByComp.get(c.id) || []).map((ind) => ({
          id: ind.id,
          competencyId: ind.competency_id,
          level: ind.level,
          indicatorText: ind.indicator_text
        }))
      })),
      targets: targetsRes.rows.map((t) => ({
        id: t.id,
        frameworkVersionId: t.framework_version_id,
        roleId: t.role_id,
        competencyId: t.competency_id,
        targetLevel: t.target_level,
        status: t.status
      }))
    };
  });

  app.post('/api/framework/roles', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const parsed = RoleInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid role payload.', details: parsed.error.flatten() });
    }

    const pool = getPool();
    const { slug, name, category, description, isCritical, isActive } = parsed.data;
    try {
      const res = await pool.query(
        `INSERT INTO roles (slug, name, category, description, is_critical, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, slug, name, category, description, is_critical, is_active`,
        [slug, name, category, description, isCritical, isActive]
      );
      const created = res.rows[0];
      await recordAudit(request.currentUser!.id, 'role.create', 'role', created.id, null, created);
      return reply.code(201).send({
        id: created.id,
        slug: created.slug,
        name: created.name,
        category: created.category,
        description: created.description,
        isCritical: created.is_critical,
        isActive: created.is_active
      });
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        return reply.code(409).send({ error: 'A role with this slug already exists.' });
      }
      throw err;
    }
  });

  app.patch('/api/framework/roles/:id', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    const parsed = RoleInputSchema.partial().safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid role update payload.', details: parsed.error.flatten() });
    }

    const pool = getPool();
    const existingRes = await pool.query('SELECT * FROM roles WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Role not found.' });
    }
    const existing = existingRes.rows[0];

    const updatedRes = await pool.query(
      `UPDATE roles
       SET slug = COALESCE($1, slug),
           name = COALESCE($2, name),
           category = COALESCE($3, category),
           description = COALESCE($4, description),
           is_critical = COALESCE($5, is_critical),
           is_active = COALESCE($6, is_active),
           updated_at = NOW()
       WHERE id = $7
       RETURNING id, slug, name, category, description, is_critical, is_active`,
      [
        parsed.data.slug ?? null,
        parsed.data.name ?? null,
        parsed.data.category ?? null,
        parsed.data.description ?? null,
        parsed.data.isCritical ?? null,
        parsed.data.isActive ?? null,
        id
      ]
    );
    const updated = updatedRes.rows[0];
    await recordAudit(request.currentUser!.id, 'role.update', 'role', id, existing, updated);
    return {
      id: updated.id,
      slug: updated.slug,
      name: updated.name,
      category: updated.category,
      description: updated.description,
      isCritical: updated.is_critical,
      isActive: updated.is_active
    };
  });

  app.post('/api/framework/competencies', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const parsed = CompetencyInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid competency payload.', details: parsed.error.flatten() });
    }

    const { tier, roleId, slug, name, description, weight, displayOrder, isActive, indicators } = parsed.data;
    if (tier === 'vertical' && !roleId) {
      return reply.code(400).send({ error: 'Vertical competencies must specify a roleId.' });
    }

    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const compRes = await client.query(
        `INSERT INTO competencies (tier, role_id, slug, name, description, weight, display_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, tier, role_id, slug, name, description, weight, display_order, is_active`,
        [tier, tier === 'core' ? null : roleId, slug, name, description, weight, displayOrder, isActive]
      );
      const created = compRes.rows[0];

      if (indicators && indicators.length > 0) {
        for (const ind of indicators) {
          await client.query(
            `INSERT INTO behavioural_indicators (competency_id, level, indicator_text)
             VALUES ($1, $2, $3)
             ON CONFLICT (competency_id, level) DO UPDATE SET indicator_text = EXCLUDED.indicator_text`,
            [created.id, ind.level, ind.indicatorText]
          );
        }
      }

      await client.query('COMMIT');
      await recordAudit(request.currentUser!.id, 'competency.create', 'competency', created.id, null, created);
      return reply.code(201).send({
        id: created.id,
        tier: created.tier,
        roleId: created.role_id,
        slug: created.slug,
        name: created.name,
        description: created.description,
        weight: Number(created.weight),
        displayOrder: created.display_order,
        isActive: created.is_active
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  app.patch('/api/framework/competencies/:id', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const { id } = request.params as { id: string };
    const parsed = CompetencyInputSchema.partial().safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid competency update payload.', details: parsed.error.flatten() });
    }

    const pool = getPool();
    const existingRes = await pool.query('SELECT * FROM competencies WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Competency not found.' });
    }
    const existing = existingRes.rows[0];

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const updatedRes = await client.query(
        `UPDATE competencies
         SET name = COALESCE($1, name),
             description = COALESCE($2, description),
             weight = COALESCE($3, weight),
             display_order = COALESCE($4, display_order),
             is_active = COALESCE($5, is_active),
             updated_at = NOW()
         WHERE id = $6
         RETURNING id, tier, role_id, slug, name, description, weight, display_order, is_active`,
        [
          parsed.data.name ?? null,
          parsed.data.description ?? null,
          parsed.data.weight ?? null,
          parsed.data.displayOrder ?? null,
          parsed.data.isActive ?? null,
          id
        ]
      );
      const updated = updatedRes.rows[0];

      if (parsed.data.indicators) {
        for (const ind of parsed.data.indicators) {
          await client.query(
            `INSERT INTO behavioural_indicators (competency_id, level, indicator_text)
             VALUES ($1, $2, $3)
             ON CONFLICT (competency_id, level) DO UPDATE SET indicator_text = EXCLUDED.indicator_text`,
            [id, ind.level, ind.indicatorText]
          );
        }
      }

      await client.query('COMMIT');
      await recordAudit(request.currentUser!.id, 'competency.update', 'competency', id, existing, updated);
      return {
        id: updated.id,
        tier: updated.tier,
        roleId: updated.role_id,
        slug: updated.slug,
        name: updated.name,
        description: updated.description,
        weight: Number(updated.weight),
        displayOrder: updated.display_order,
        isActive: updated.is_active
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  app.put('/api/framework/targets', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const parsed = TargetLevelUpdateSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid target level payload.', details: parsed.error.flatten() });
    }

    const pool = getPool();
    const fvRes = await pool.query<{ id: string }>(
      'SELECT id FROM framework_versions ORDER BY version_number DESC LIMIT 1'
    );
    if (fvRes.rows.length === 0) {
      return reply.code(404).send({ error: 'No framework version found.' });
    }
    const fvId = fvRes.rows[0].id;
    const { roleId, competencyId, targetLevel, status } = parsed.data;

    const upserted = await pool.query(
      `INSERT INTO role_competency_targets (framework_version_id, role_id, competency_id, target_level, status, updated_by, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (framework_version_id, role_id, competency_id)
       DO UPDATE SET target_level = EXCLUDED.target_level, status = EXCLUDED.status, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING id, framework_version_id, role_id, competency_id, target_level, status`,
      [fvId, roleId, competencyId, targetLevel, status, request.currentUser!.id]
    );

    const row = upserted.rows[0];
    await recordAudit(request.currentUser!.id, 'target.upsert', 'role_competency_target', row.id, null, row);

    return {
      id: row.id,
      frameworkVersionId: row.framework_version_id,
      roleId: row.role_id,
      competencyId: row.competency_id,
      targetLevel: row.target_level,
      status: row.status
    };
  });

  app.put('/api/framework/thresholds', async (request, reply) => {
    if (!requireAnyRole(['admin'], request, reply)) return;
    const parsed = ScoringThresholdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid thresholds payload.', details: parsed.error.flatten() });
    }
    const { level1MinPct, level2MinPct, level3MinPct } = parsed.data;
    if (!(level1MinPct < level2MinPct && level2MinPct < level3MinPct)) {
      return reply.code(400).send({ error: 'Thresholds must be strictly increasing (Level 1 < Level 2 < Level 3).' });
    }

    const pool = getPool();
    const fvRes = await pool.query('SELECT * FROM framework_versions ORDER BY version_number DESC LIMIT 1');
    if (fvRes.rows.length === 0) {
      return reply.code(404).send({ error: 'No framework version found.' });
    }
    const current = fvRes.rows[0];
    const updatedRes = await pool.query(
      `UPDATE framework_versions SET scoring_thresholds_json = $1 WHERE id = $2 RETURNING scoring_thresholds_json`,
      [JSON.stringify(parsed.data), current.id]
    );
    await recordAudit(
      request.currentUser!.id,
      'framework.thresholds.update',
      'framework_version',
      current.id,
      current.scoring_thresholds_json,
      parsed.data
    );
    return { scoringThresholds: updatedRes.rows[0].scoring_thresholds_json };
  });
}
