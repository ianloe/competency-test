import { getPool } from './db/pool.js';

export async function recordAudit(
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
