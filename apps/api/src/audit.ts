import { getPool } from './db/pool.js';

const SENSITIVE_KEY_RE = /(password|password_hash|totp_secret|token|secret|public_key)/i;

export function redactAuditValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => redactAuditValue(item));
  }
  if (typeof value === 'object') {
    const input = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) {
      if (SENSITIVE_KEY_RE.test(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redactAuditValue(v);
      }
    }
    return out;
  }
  return value;
}

export async function recordAudit(
  actorUserId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  beforeJson: unknown,
  afterJson: unknown
): Promise<void> {
  const pool = getPool();
  const safeBefore = beforeJson ? JSON.stringify(redactAuditValue(beforeJson)) : null;
  const safeAfter = afterJson ? JSON.stringify(redactAuditValue(afterJson)) : null;
  await pool.query(
    `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, before_json, after_json)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [actorUserId, action, entityType, entityId, safeBefore, safeAfter]
  );
}
