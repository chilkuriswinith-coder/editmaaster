import { sha256Hex } from '../config/crypto.js';
import type { DbClient } from '../database/db.js';

export async function writeAuditLog(
  db: DbClient,
  entry: {
    actorId: string | null;
    action: string;
    targetType: string;
    targetId: string;
    diff?: Record<string, unknown>;
    ip?: string;
  }
): Promise<void> {
  await db.query(
    `INSERT INTO audit_logs (actor_id, action, target_type, target_id, diff, ip_hash)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
    [
      entry.actorId,
      entry.action,
      entry.targetType,
      entry.targetId,
      JSON.stringify(entry.diff ?? {}),
      entry.ip ? sha256Hex(entry.ip).slice(0, 16) : 'local',
    ]
  );
}
