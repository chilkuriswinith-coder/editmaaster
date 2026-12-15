import { ROLES } from '@2bhk/shared';
import {
  encryptSensitiveString,
  generateBase32Secret,
  hashPassword,
} from '../config/crypto.js';
import { env } from '../config/env.js';
import { createDatabase, runMigrations, type DbClient } from '../database/db.js';
import { seedDatabase } from '../database/seed.js';
import { writeAuditLog } from '../middleware/audit.js';

export interface BootstrapOwnerOptions {
  email: string;
  password: string;
  displayName?: string;
  username?: string;
  enableMfa?: boolean;
}

export interface BootstrapOwnerResult {
  userId: string;
  email: string;
  totpSecret: string | null;
  otpauthUri: string | null;
}

/**
 * Explicitly provisions the single Owner Administrator account using secure environment or CLI arguments.
 * Enforces strong password validation and optional RFC-6238 TOTP MFA provisioning.
 */
export async function bootstrapOwnerAccount(
  db: DbClient,
  opts: BootstrapOwnerOptions
): Promise<BootstrapOwnerResult> {
  const cleanEmail = opts.email.trim().toLowerCase();
  if (opts.password.length < 12) {
    throw new Error('Owner password must be at least 12 characters long.');
  }

  const existingOwner = await db.query<{ id: string; email: string }>(
    `SELECT id, email FROM users WHERE is_owner = true AND deleted_at IS NULL`
  );
  if (existingOwner.rows.length > 0 && existingOwner.rows[0].email !== cleanEmail) {
    throw new Error(
      `An owner account (${existingOwner.rows[0].email}) already exists. Multi-owner creation is blocked.`
    );
  }

  const passwordHash = await hashPassword(opts.password);
  const totpSecret = opts.enableMfa !== false ? generateBase32Secret() : null;
  const totpEnc = totpSecret ? encryptSensitiveString(totpSecret) : null;

  const userRes = await db.query<{ id: string }>(
    `INSERT INTO users (email, password_hash, is_owner, email_verified_at, totp_secret_enc, mfa_enabled)
     VALUES ($1, $2, true, NOW(), $3, $4)
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           is_owner = true,
           email_verified_at = NOW(),
           totp_secret_enc = COALESCE(users.totp_secret_enc, EXCLUDED.totp_secret_enc),
           mfa_enabled = (users.mfa_enabled OR EXCLUDED.mfa_enabled)
     RETURNING id`,
    [cleanEmail, passwordHash, totpEnc, Boolean(totpSecret)]
  );
  const userId = userRes.rows[0].id;

  const ownerRole = await db.query<{ id: string }>(
    `SELECT id FROM roles WHERE slug = $1`,
    [ROLES.OWNER_ADMIN]
  );
  if (ownerRole.rows[0]) {
    await db.query(
      `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [userId, ownerRole.rows[0].id]
    );
  }

  await db.query(
    `INSERT INTO profiles (user_id, username, display_name, headline, bio, skill_level)
     VALUES ($1, $2, $3, 'Founder & Sole Owner', 'Creative Director & System Administrator at THE 2BHK VERSE.', 'Advanced')
     ON CONFLICT (user_id) DO NOTHING`,
    [
      userId,
      opts.username ?? 'owner.2bhk',
      opts.displayName ?? 'Studio Owner',
    ]
  );

  await writeAuditLog(db, {
    actorId: userId,
    action: 'owner.bootstrapped',
    targetType: 'user',
    targetId: userId,
    diff: { mfaEnabled: Boolean(totpSecret) },
  });

  const otpauthUri = totpSecret
    ? `otpauth://totp/THE%202BHK%20VERSE:${encodeURIComponent(cleanEmail)}?secret=${totpSecret}&issuer=THE%202BHK%20VERSE`
    : null;

  return {
    userId,
    email: cleanEmail,
    totpSecret,
    otpauthUri,
  };
}

// CLI execution when called directly via `pnpm bootstrap:owner`
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('bootstrapOwner.ts');

if (isDirectRun) {
  (async () => {
    const email = process.env.OWNER_EMAIL ?? env.OWNER_BOOTSTRAP_EMAIL;
    const password = process.env.OWNER_PASSWORD ?? env.OWNER_BOOTSTRAP_TOKEN;

    if (!email || !password) {
      console.error(
        'Missing OWNER_EMAIL / OWNER_PASSWORD (or OWNER_BOOTSTRAP_EMAIL / OWNER_BOOTSTRAP_TOKEN) environment variables.'
      );
      process.exit(1);
    }

    const db = createDatabase();
    await runMigrations(db);
    await seedDatabase(db);
    const result = await bootstrapOwnerAccount(db, {
      email,
      password,
      enableMfa: true,
    });
    console.log('Owner account bootstrapped securely:', {
      userId: result.userId,
      email: result.email,
      otpauthUri: result.otpauthUri,
    });
    await db.close();
  })();
}
