import { Router } from 'express';
import { randomBytes, randomInt } from 'node:crypto';
import { z } from 'zod';
import {
  ThemeDefinitionSchema,
  ThemeIdSchema,
  TypographyPresetSchema,
} from '@2bhk/schemas';
import { BRAND, ROLES } from '@2bhk/shared';
import { sha256Hex } from '../../config/crypto.js';
import type { DbClient } from '../../database/db.js';
import {
  requireAuth,
  requireOwner,
  requireOwnerStepUp,
} from '../../middleware/auth.js';
import { writeAuditLog } from '../../middleware/audit.js';
import { validateBody } from '../../middleware/common.js';
import { inspectStudioAssetUpload, uploadMiddleware } from '../../middleware/upload.js';

const UNSAFE_MARKUP_RE =
  /<\s*script|javascript:|on\w+\s*=|<\s*iframe|<\s*object|<\s*embed/i;

function findUnsafeMarkup(value: unknown, path = 'root'): string | null {
  if (typeof value === 'string') {
    if (UNSAFE_MARKUP_RE.test(value)) {
      return `Executable HTML/script markup rejected at ${path}`;
    }
    return null;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const hit = findUnsafeMarkup(value[i], `${path}[${i}]`);
      if (hit) return hit;
    }
    return null;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      const hit = findUnsafeMarkup(v, `${path}.${k}`);
      if (hit) return hit;
    }
  }
  return null;
}

const RoleSwitchSchema = z.object({
  role: z.enum([ROLES.STUDENT, ROLES.INSTRUCTOR]),
});

const UserStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
});

const AdminCourseCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(4).max(140),
  subtitle: z.string().trim().min(6).max(240),
  overview: z.string().trim().min(10).max(2000),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  categorySlug: z.string().trim().min(2),
  priceInr: z.number().int().min(0).max(500000),
  anchorPriceInr: z.number().int().min(0).max(500000),
  accentHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

const BrandSettingsSchema = z.object({
  name: z.literal(BRAND.name).default(BRAND.name),
  campaignTitle: z.string().trim().min(3).max(80),
  tagline: z.string().trim().min(3).max(80),
  typography: TypographyPresetSchema,
  motion: z.object({
    intensity: z.enum(['full', 'balanced', 'reduced']),
    easeSnappy: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    easeEditorial: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    durationFastMs: z.number().int().min(80).max(1500),
    durationBaseMs: z.number().int().min(150).max(2500),
    durationSlowMs: z.number().int().min(250).max(4000),
    staggerMs: z.number().int().min(0).max(300),
  }),
  promoBanner: z.object({
    enabled: z.boolean(),
    text: z.string().trim().min(2).max(180),
    ctaLabel: z.string().trim().min(1).max(40),
    ctaHref: z.string().trim().startsWith('/'),
  }),
});

const PageSectionItemSchema = z.object({
  key: z.string().trim().min(2).max(60),
  type: z.enum([
    'hero_3d',
    'reel_strip',
    'course_showcase',
    'software_constellation',
    'sticky_story',
    'pricing_tiers',
    'giveaway_spotlight',
    'community_wall',
  ]),
  variant: z.string().trim().min(2).max(60),
  enabled: z.boolean(),
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(320).optional(),
  ctaLabel: z.string().trim().max(40).optional(),
  ctaHref: z.string().trim().max(120).optional(),
});

const PageDraftSchema = z.object({
  seoMeta: z
    .object({
      title: z.string().trim().min(2).max(140),
      description: z.string().trim().min(4).max(320),
    })
    .optional(),
  sections: z.array(PageSectionItemSchema).min(1).max(20),
});

const ModerationUpdateSchema = z.object({
  action: z.enum(['reviewed_keep', 'removed_content', 'dismissed']),
});

const PublishNoteSchema = z.object({
  note: z.string().trim().max(200).optional(),
  activate: z.boolean().optional(),
});

const NavigationBulkSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().uuid(),
      label: z.string().trim().min(1).max(40),
      href: z.string().trim().startsWith('/'),
      position: z.number().int().min(0).max(1000),
      isEnabled: z.boolean(),
    })
  ),
});

const AdminGiveawayCreateSchema = z.object({
  slug: z.string().trim().min(3).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(5).max(140),
  category: z.string().trim().min(3).max(60),
  bannerSubtitle: z.string().trim().min(5).max(180),
  prizeDetails: z.array(z.string().trim().min(2)).min(1),
  eligibilityRules: z.string().trim().min(5).max(300),
  daysOpen: z.number().int().min(1).max(90).default(14),
  maxWinners: z.number().int().min(1).max(500).default(5),
});

export function createAdminRouter(db: DbClient) {
  const router = Router();

  // Strictly Owner-only administrative perimeter
  router.use(requireAuth(db), requireOwner);

  router.get('/overview', async (_req, res, next) => {
    try {
      const [users, courses, enrollments, submissions, giveaways, reports, aiLogs] =
        await Promise.all([
          db.query(`SELECT id FROM users WHERE deleted_at IS NULL`),
          db.query(`SELECT id FROM courses WHERE deleted_at IS NULL`),
          db.query(`SELECT id FROM enrollments WHERE status = 'active'`),
          db.query(`SELECT id FROM submissions`),
          db.query(`SELECT id FROM giveaway_entries`),
          db.query(`SELECT id FROM content_reports WHERE status = 'pending'`),
          db.query<{ tokens_in: number; tokens_out: number }>(
            `SELECT tokens_in, tokens_out FROM ai_usage_logs`
          ),
        ]);

      const totalTokens = aiLogs.rows.reduce(
        (acc, r) => acc + r.tokens_in + r.tokens_out,
        0
      );

      res.json({
        kpis: {
          totalUsers: users.rows.length,
          publishedCourses: courses.rows.length,
          activeEnrollments: enrollments.rows.length,
          assignmentSubmissions: submissions.rows.length,
          giveawayEntries: giveaways.rows.length,
          pendingReports: reports.rows.length,
          totalAiTokens: totalTokens,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // --- USERS & RBAC (Cannot grant owner_admin through web API) ---
  router.get('/users', async (_req, res, next) => {
    try {
      const users = await db.query<{
        id: string;
        email: string;
        is_owner: boolean;
        mfa_enabled: boolean;
        status: string;
        last_login_at: string | null;
        created_at: string;
      }>(
        `SELECT id, email, is_owner, mfa_enabled, status, last_login_at, created_at
         FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC`
      );
      const profiles = await db.query<{
        user_id: string;
        username: string;
        display_name: string;
      }>(`SELECT user_id, username, display_name FROM profiles`);
      const userRoles = await db.query<{ user_id: string; slug: string }>(
        `SELECT ur.user_id, r.slug FROM user_roles ur JOIN roles r ON r.id = ur.role_id`
      );

      res.json({
        users: users.rows.map((u) => ({
          ...u,
          profile: profiles.rows.find((p) => p.user_id === u.id) ?? null,
          roles: userRoles.rows
            .filter((r) => r.user_id === u.id)
            .map((r) => r.slug),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/users/:id/role',
    requireOwnerStepUp,
    validateBody(RoleSwitchSchema),
    async (req, res, next) => {
      try {
        const targetId = String(req.params.id);
        const { role } = req.body as z.infer<typeof RoleSwitchSchema>;
        if (targetId === req.auth!.userId) {
          res.status(400).json({ error: 'Owner role cannot be downgraded here' });
          return;
        }
        const roleRow = await db.query<{ id: string }>(
          `SELECT id FROM roles WHERE slug = $1`,
          [role]
        );
        if (!roleRow.rows.length) {
          res.status(404).json({ error: 'Role not found' });
          return;
        }
        await db.query(`DELETE FROM user_roles WHERE user_id = $1`, [targetId]);
        await db.query(
          `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`,
          [targetId, roleRow.rows[0].id]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.user_role_updated',
          targetType: 'user',
          targetId,
          diff: { role },
          ip: req.ip,
        });
        res.json({ updated: true, role });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/users/:id/status',
    requireOwnerStepUp,
    validateBody(UserStatusSchema),
    async (req, res, next) => {
      try {
        const targetId = String(req.params.id);
        if (targetId === req.auth!.userId) {
          res.status(400).json({ error: 'Cannot suspend active owner account' });
          return;
        }
        const { status } = req.body as z.infer<typeof UserStatusSchema>;
        await db.query(`UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2`, [
          status,
          targetId,
        ]);
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.user_status_updated',
          targetType: 'user',
          targetId,
          diff: { status },
          ip: req.ip,
        });
        res.json({ updated: true, status });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- SECURITY SESSIONS & AUDIT LOGS ---
  router.get('/sessions', async (_req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT s.id, s.user_id, u.email, u.is_owner, s.ip_hash, s.user_agent,
                s.step_up_verified_until, s.revoked_at, s.expires_at, s.created_at
         FROM admin_sessions s
         JOIN users u ON u.id = s.user_id
         ORDER BY s.created_at DESC
         LIMIT 50`
      );
      res.json({ sessions: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/sessions/:id/revoke',
    requireOwnerStepUp,
    async (req, res, next) => {
      try {
        const sessionId = String(req.params.id);
        await db.query(
          `UPDATE admin_sessions SET revoked_at = NOW() WHERE id = $1`,
          [sessionId]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.session_revoked',
          targetType: 'session',
          targetId: sessionId,
          ip: req.ip,
        });
        res.json({ revoked: true });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/audit-logs', async (_req, res, next) => {
    try {
      const logs = await db.query(
        `SELECT a.id, a.action, a.target_type, a.target_id, a.diff, a.ip_hash, a.created_at,
                u.email AS actor_email
         FROM audit_logs a
         LEFT JOIN users u ON u.id = a.actor_id
         ORDER BY a.created_at DESC
         LIMIT 100`
      );
      res.json({ logs: logs.rows });
    } catch (err) {
      next(err);
    }
  });

  // --- COURSE STUDIO ---
  router.get('/courses', async (_req, res, next) => {
    try {
      const courses = await db.query(
        `SELECT id, slug, title, subtitle, level, price_inr, anchor_price_inr,
                accent_hex, is_published, is_featured, enrollment_count, created_at
         FROM courses WHERE deleted_at IS NULL ORDER BY created_at DESC`
      );
      res.json({ courses: courses.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/courses',
    validateBody(AdminCourseCreateSchema),
    async (req, res, next) => {
      try {
        const body = req.body as z.infer<typeof AdminCourseCreateSchema>;
        const catRes = await db.query<{ id: string }>(
          `SELECT id FROM categories WHERE slug = $1`,
          [body.categorySlug]
        );
        if (!catRes.rows.length) {
          res.status(404).json({ error: 'Software category not found' });
          return;
        }
        const instRes = await db.query<{ id: string }>(
          `SELECT id FROM users WHERE status = 'active' LIMIT 1`
        );
        const instructorId = instRes.rows[0]?.id ?? req.auth!.userId;

        const created = await db.query<{ id: string }>(
          `INSERT INTO courses (slug, title, subtitle, overview, instructor_id, level, duration_seconds, price_inr, anchor_price_inr, accent_hex, is_published, is_featured)
           VALUES ($1, $2, $3, $4, $5, $6, 3600, $7, $8, $9, $10, $11)
           RETURNING *`,
          [
            body.slug,
            body.title,
            body.subtitle,
            body.overview,
            instructorId,
            body.level,
            body.priceInr,
            body.anchorPriceInr,
            body.accentHex,
            body.isPublished,
            body.isFeatured,
          ]
        );
        await db.query(
          `INSERT INTO course_categories (course_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [created.rows[0].id, catRes.rows[0].id]
        );

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.course_created',
          targetType: 'course',
          targetId: created.rows[0].id,
          diff: { slug: body.slug },
          ip: req.ip,
        });
        res.status(201).json({ course: created.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- MODERATION & GIVEAWAY CONTROL ---
  router.get('/moderation/reports', async (_req, res, next) => {
    try {
      const reports = await db.query(
        `SELECT r.id, r.target_type, r.target_id, r.reason, r.details, r.status, r.created_at,
                u.email AS reporter_email
         FROM content_reports r
         LEFT JOIN users u ON u.id = r.reporter_id
         ORDER BY r.created_at DESC`
      );
      res.json({ reports: reports.rows });
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/moderation/reports/:id',
    validateBody(ModerationUpdateSchema),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const { action } = req.body as z.infer<typeof ModerationUpdateSchema>;
        const repRes = await db.query<{
          id: string;
          target_type: string;
          target_id: string;
        }>(`SELECT id, target_type, target_id FROM content_reports WHERE id = $1`, [id]);
        const report = repRes.rows[0];
        if (!report) {
          res.status(404).json({ error: 'Report not found' });
          return;
        }
        const status = action === 'dismissed' ? 'dismissed' : 'reviewed';
        await db.query(`UPDATE content_reports SET status = $1 WHERE id = $2`, [
          status,
          id,
        ]);
        if (action === 'removed_content' && report.target_type === 'challenge_submission') {
          await db.query(
            `UPDATE challenge_submissions SET moderation_status = 'removed' WHERE CAST(id AS TEXT) = $1`,
            [report.target_id]
          );
        }
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.moderation_resolved',
          targetType: 'report',
          targetId: id,
          diff: { action },
          ip: req.ip,
        });
        res.json({ updated: true, status });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/giveaways',
    validateBody(AdminGiveawayCreateSchema),
    async (req, res, next) => {
      try {
        const body = req.body as z.infer<typeof AdminGiveawayCreateSchema>;
        const seedHash = `sha256:${sha256Hex(randomBytes(16).toString('hex')).slice(0, 16)}`;
        const endsAtIso = new Date(
          Date.now() + body.daysOpen * 24 * 60 * 60 * 1000
        ).toISOString();
        const created = await db.query(
          `INSERT INTO giveaways (slug, title, category, banner_subtitle, prize_details, eligibility_rules, starts_at, ends_at, max_winners, status, seed_hash)
           VALUES ($1, $2, $3, $4, $5::jsonb, $6, NOW(), $7, $8, 'OPEN', $9)
           RETURNING *`,
          [
            body.slug,
            body.title,
            body.category,
            body.bannerSubtitle,
            JSON.stringify(body.prizeDetails),
            body.eligibilityRules,
            endsAtIso,
            body.maxWinners,
            seedHash,
          ]
        );
        res.status(201).json({ giveaway: created.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/giveaways/:id/draw-winners',
    requireOwnerStepUp,
    async (req, res, next) => {
      try {
        const giveawayId = String(req.params.id);
        const gRes = await db.query<{
          id: string;
          title: string;
          max_winners: number;
          status: string;
          seed_hash: string;
        }>(`SELECT * FROM giveaways WHERE id = $1`, [giveawayId]);
        const giveaway = gRes.rows[0];
        if (!giveaway) {
          res.status(404).json({ error: 'Giveaway not found' });
          return;
        }
        const entriesRes = await db.query<{
          id: string;
          user_id: string;
          ticket_code: string;
        }>(
          `SELECT id, user_id, ticket_code FROM giveaway_entries WHERE giveaway_id = $1 ORDER BY created_at ASC`,
          [giveawayId]
        );
        if (entriesRes.rows.length === 0) {
          res.status(400).json({ error: 'No eligible entries found for winner draw' });
          return;
        }

        const existingWinners = await db.query<{ entry_id: string }>(
          `SELECT entry_id FROM giveaway_winners WHERE giveaway_id = $1`,
          [giveawayId]
        );
        if (existingWinners.rows.length > 0) {
          res.status(409).json({ error: 'Winners have already been drawn for this giveaway' });
          return;
        }

        const pool = [...entriesRes.rows];
        const winCount = Math.min(giveaway.max_winners, pool.length);
        const winners = [];
        for (let i = 0; i < winCount; i++) {
          const idx = randomInt(0, pool.length);
          const chosen = pool.splice(idx, 1)[0];
          const proof = {
            algorithm: 'CSPRNG-randomInt',
            seedCommitment: giveaway.seed_hash,
            poolSizeAtDraw: entriesRes.rows.length,
            drawTimestamp: new Date().toISOString(),
          };
          await db.query(
            `INSERT INTO giveaway_winners (giveaway_id, entry_id, user_id, audit_proof)
             VALUES ($1, $2, $3, $4::jsonb)`,
            [giveawayId, chosen.id, chosen.user_id, JSON.stringify(proof)]
          );
          await db.query(
            `INSERT INTO notifications (user_id, category, title, body, link)
             VALUES ($1, 'giveaway', $2, $3, '/student/giveaways')`,
            [
              chosen.user_id,
              `Winner Announced: ${giveaway.title}`,
              `Your ticket ${chosen.ticket_code} was selected in the auditable draw.`,
            ]
          );
          winners.push(chosen);
        }

        await db.query(`UPDATE giveaways SET status = 'COMPLETED', updated_at = NOW() WHERE id = $1`, [
          giveawayId,
        ]);

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.giveaway_winners_drawn',
          targetType: 'giveaway',
          targetId: giveawayId,
          diff: { winnerCount: winners.length },
          ip: req.ip,
        });

        res.json({ winners, status: 'COMPLETED' });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- PHASE 11: THEME STUDIO (ALL 4 THEMES, DRAFT, PUBLISH, ROLLBACK) ---
  router.get('/themes', async (_req, res, next) => {
    try {
      const themes = await db.query(
        `SELECT id, slug, name, is_active, draft_tokens, published_tokens, updated_at
         FROM theme_configs ORDER BY slug ASC`
      );
      const versions = await db.query(
        `SELECT id, theme_id, version_num, tokens_snapshot, note, created_at
         FROM theme_versions ORDER BY version_num DESC`
      );
      res.json({
        themes: themes.rows.map((t) => ({
          ...t,
          versions: versions.rows.filter(
            (v) => (v as { theme_id: string }).theme_id === (t as { id: string }).id
          ),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/themes/:slug/draft',
    validateBody(ThemeDefinitionSchema),
    async (req, res, next) => {
      try {
        const slugParsed = ThemeIdSchema.safeParse(req.params.slug);
        if (!slugParsed.success) {
          res.status(400).json({ error: 'Invalid theme identifier' });
          return;
        }
        const unsafe = findUnsafeMarkup(req.body);
        if (unsafe) {
          res.status(400).json({ code: 'UNSAFE_CONTENT_REJECTED', error: unsafe });
          return;
        }

        const updated = await db.query(
          `UPDATE theme_configs SET draft_tokens = $1::jsonb, updated_by = $2, updated_at = NOW()
           WHERE slug = $3 RETURNING *`,
          [JSON.stringify(req.body), req.auth!.userId, slugParsed.data]
        );
        if (!updated.rows.length) {
          res.status(404).json({ error: 'Theme config not found' });
          return;
        }

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'theme.draft_saved',
          targetType: 'theme',
          targetId: slugParsed.data,
          ip: req.ip,
        });

        res.json({ theme: updated.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/themes/:slug/publish',
    requireOwnerStepUp,
    validateBody(PublishNoteSchema),
    async (req, res, next) => {
      try {
        const slugParsed = ThemeIdSchema.safeParse(req.params.slug);
        if (!slugParsed.success) {
          res.status(400).json({ error: 'Invalid theme identifier' });
          return;
        }
        const { note, activate } = req.body as z.infer<typeof PublishNoteSchema>;
        const existing = await db.query<{ id: string; draft_tokens: unknown }>(
          `SELECT id, draft_tokens FROM theme_configs WHERE slug = $1`,
          [slugParsed.data]
        );
        if (!existing.rows.length) {
          res.status(404).json({ error: 'Theme config not found' });
          return;
        }
        const validated = ThemeDefinitionSchema.parse(existing.rows[0].draft_tokens);
        const verRes = await db.query<{ max_ver: number | null }>(
          `SELECT MAX(version_num) AS max_ver FROM theme_versions WHERE theme_id = $1`,
          [existing.rows[0].id]
        );
        const nextVer = (verRes.rows[0]?.max_ver ?? 0) + 1;

        await db.query(
          `UPDATE theme_configs SET published_tokens = $1::jsonb, updated_by = $2, updated_at = NOW() WHERE id = $3`,
          [JSON.stringify(validated), req.auth!.userId, existing.rows[0].id]
        );

        if (activate) {
          await db.query(`UPDATE theme_configs SET is_active = false`);
          await db.query(`UPDATE theme_configs SET is_active = true WHERE id = $1`, [
            existing.rows[0].id,
          ]);
        }

        const version = await db.query(
          `INSERT INTO theme_versions (theme_id, version_num, tokens_snapshot, published_by, note)
           VALUES ($1, $2, $3::jsonb, $4, $5)
           RETURNING *`,
          [
            existing.rows[0].id,
            nextVer,
            JSON.stringify(validated),
            req.auth!.userId,
            note ?? `Published ${slugParsed.data} v${nextVer}`,
          ]
        );

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'theme.published',
          targetType: 'theme',
          targetId: slugParsed.data,
          diff: { version: nextVer, activate: Boolean(activate) },
          ip: req.ip,
        });

        res.json({ published: true, version: version.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/themes/:slug/activate',
    requireOwnerStepUp,
    async (req, res, next) => {
      try {
        const slugParsed = ThemeIdSchema.safeParse(req.params.slug);
        if (!slugParsed.success) {
          res.status(400).json({ error: 'Invalid theme identifier' });
          return;
        }
        await db.query(`UPDATE theme_configs SET is_active = false`);
        await db.query(
          `UPDATE theme_configs SET is_active = true, updated_by = $1, updated_at = NOW() WHERE slug = $2`,
          [req.auth!.userId, slugParsed.data]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'theme.activated',
          targetType: 'theme',
          targetId: slugParsed.data,
          ip: req.ip,
        });
        res.json({ activeTheme: slugParsed.data });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/themes/:slug/rollback/:versionId',
    requireOwnerStepUp,
    async (req, res, next) => {
      try {
        const slugParsed = ThemeIdSchema.safeParse(req.params.slug);
        if (!slugParsed.success) {
          res.status(400).json({ error: 'Invalid theme identifier' });
          return;
        }
        const verRes = await db.query<{
          theme_id: string;
          version_num: number;
          tokens_snapshot: unknown;
        }>(
          `SELECT tv.theme_id, tv.version_num, tv.tokens_snapshot
           FROM theme_versions tv
           JOIN theme_configs tc ON tc.id = tv.theme_id
           WHERE tc.slug = $1 AND tv.id = $2`,
          [slugParsed.data, String(req.params.versionId)]
        );
        const snap = verRes.rows[0];
        if (!snap) {
          res.status(404).json({ error: 'Theme version snapshot not found' });
          return;
        }
        const validated = ThemeDefinitionSchema.parse(snap.tokens_snapshot);
        await db.query(
          `UPDATE theme_configs
           SET draft_tokens = $1::jsonb, published_tokens = $1::jsonb, updated_by = $2, updated_at = NOW()
           WHERE id = $3`,
          [JSON.stringify(validated), req.auth!.userId, snap.theme_id]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'theme.rolled_back',
          targetType: 'theme',
          targetId: slugParsed.data,
          diff: { restoredVersion: snap.version_num },
          ip: req.ip,
        });
        res.json({ rolledBackToVersion: snap.version_num, tokens: validated });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- APPEARANCE, TYPOGRAPHY, MOTION & BRAND SETTINGS ---
  router.get('/settings/brand', async (_req, res, next) => {
    try {
      const row = await db.query<{ public_value: unknown }>(
        `SELECT public_value FROM site_settings WHERE key = 'brand_identity'`
      );
      res.json({ brand: row.rows[0]?.public_value ?? null });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/settings/brand',
    requireOwnerStepUp,
    validateBody(BrandSettingsSchema),
    async (req, res, next) => {
      try {
        const unsafe = findUnsafeMarkup(req.body);
        if (unsafe) {
          res.status(400).json({ code: 'UNSAFE_CONTENT_REJECTED', error: unsafe });
          return;
        }
        await db.query(
          `INSERT INTO site_settings (key, public_value, updated_by)
           VALUES ('brand_identity', $1::jsonb, $2)
           ON CONFLICT (key) DO UPDATE SET public_value = EXCLUDED.public_value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [JSON.stringify(req.body), req.auth!.userId]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'admin.brand_appearance_published',
          targetType: 'site_settings',
          targetId: 'brand_identity',
          ip: req.ip,
        });
        res.json({ brand: req.body });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- CONTENT STUDIO & HOMEPAGE BUILDER ---
  router.get('/pages/:pageKey', async (req, res, next) => {
    try {
      const key = String(req.params.pageKey);
      const page = await db.query(
        `SELECT id, page_key, seo_meta, draft_layout, published_layout, updated_at
         FROM page_content WHERE page_key = $1`,
        [key]
      );
      const history = await db.query(
        `SELECT id, version, snapshot, note, created_at
         FROM publishing_history WHERE entity_type = 'page' AND entity_id = $1
         ORDER BY version DESC LIMIT 20`,
        [key]
      );
      if (!page.rows.length) {
        res.status(404).json({ error: 'Page not found' });
        return;
      }
      res.json({ page: page.rows[0], history: history.rows });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/pages/:pageKey/draft',
    validateBody(PageDraftSchema),
    async (req, res, next) => {
      try {
        const key = String(req.params.pageKey);
        const unsafe = findUnsafeMarkup(req.body);
        if (unsafe) {
          res.status(400).json({ code: 'UNSAFE_CONTENT_REJECTED', error: unsafe });
          return;
        }
        const { seoMeta, sections } = req.body as z.infer<typeof PageDraftSchema>;
        const updated = await db.query(
          `UPDATE page_content
           SET draft_layout = $1::jsonb,
               seo_meta = COALESCE($2::jsonb, seo_meta),
               updated_by = $3,
               updated_at = NOW()
           WHERE page_key = $4
           RETURNING *`,
          [
            JSON.stringify({ sections }),
            seoMeta ? JSON.stringify(seoMeta) : null,
            req.auth!.userId,
            key,
          ]
        );
        if (!updated.rows.length) {
          res.status(404).json({ error: 'Page not found' });
          return;
        }
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'cms.draft_saved',
          targetType: 'page',
          targetId: key,
          ip: req.ip,
        });
        res.json({ page: updated.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/pages/:pageKey/publish',
    requireOwnerStepUp,
    validateBody(PublishNoteSchema),
    async (req, res, next) => {
      try {
        const key = String(req.params.pageKey);
        const { note } = req.body as z.infer<typeof PublishNoteSchema>;
        const existing = await db.query<{ draft_layout: unknown; seo_meta: unknown }>(
          `SELECT draft_layout, seo_meta FROM page_content WHERE page_key = $1`,
          [key]
        );
        if (!existing.rows.length) {
          res.status(404).json({ error: 'Page not found' });
          return;
        }
        const unsafe = findUnsafeMarkup(existing.rows[0].draft_layout);
        if (unsafe) {
          res.status(400).json({ code: 'UNSAFE_CONTENT_REJECTED', error: unsafe });
          return;
        }
        const verRes = await db.query<{ max_ver: number | null }>(
          `SELECT MAX(version) AS max_ver FROM publishing_history WHERE entity_type = 'page' AND entity_id = $1`,
          [key]
        );
        const nextVer = (verRes.rows[0]?.max_ver ?? 0) + 1;

        const updated = await db.query(
          `UPDATE page_content SET published_layout = draft_layout, updated_by = $1, updated_at = NOW()
           WHERE page_key = $2 RETURNING *`,
          [req.auth!.userId, key]
        );
        await db.query(
          `INSERT INTO publishing_history (entity_type, entity_id, version, snapshot, published_by, note)
           VALUES ('page', $1, $2, $3::jsonb, $4, $5)`,
          [
            key,
            nextVer,
            JSON.stringify(existing.rows[0].draft_layout),
            req.auth!.userId,
            note ?? `Published ${key} v${nextVer}`,
          ]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'cms.page_published',
          targetType: 'page',
          targetId: key,
          diff: { version: nextVer },
          ip: req.ip,
        });
        res.json({ page: updated.rows[0], publishedVersion: nextVer });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/pages/:pageKey/rollback/:historyId',
    requireOwnerStepUp,
    async (req, res, next) => {
      try {
        const key = String(req.params.pageKey);
        const hist = await db.query<{ version: number; snapshot: unknown }>(
          `SELECT version, snapshot FROM publishing_history
           WHERE entity_type = 'page' AND entity_id = $1 AND id = $2`,
          [key, String(req.params.historyId)]
        );
        if (!hist.rows.length) {
          res.status(404).json({ error: 'Publishing snapshot not found' });
          return;
        }
        const updated = await db.query(
          `UPDATE page_content
           SET draft_layout = $1::jsonb, published_layout = $1::jsonb, updated_by = $2, updated_at = NOW()
           WHERE page_key = $3 RETURNING *`,
          [JSON.stringify(hist.rows[0].snapshot), req.auth!.userId, key]
        );
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'cms.page_rolled_back',
          targetType: 'page',
          targetId: key,
          diff: { restoredVersion: hist.rows[0].version },
          ip: req.ip,
        });
        res.json({ page: updated.rows[0], restoredVersion: hist.rows[0].version });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- NAVIGATION STUDIO ---
  router.get('/navigation', async (_req, res, next) => {
    try {
      const items = await db.query(
        `SELECT * FROM navigation_items ORDER BY location ASC, position ASC`
      );
      res.json({ items: items.rows });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/navigation',
    validateBody(NavigationBulkSchema),
    async (req, res, next) => {
      try {
        const unsafe = findUnsafeMarkup(req.body);
        if (unsafe) {
          res.status(400).json({ code: 'UNSAFE_CONTENT_REJECTED', error: unsafe });
          return;
        }
        const { items } = req.body as z.infer<typeof NavigationBulkSchema>;
        for (const item of items) {
          await db.query(
            `UPDATE navigation_items SET label = $1, href = $2, position = $3, is_enabled = $4, updated_at = NOW() WHERE id = $5`,
            [item.label, item.href, item.position, item.isEnabled, item.id]
          );
        }
        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'cms.navigation_updated',
          targetType: 'navigation',
          targetId: 'public_header',
          diff: { count: items.length },
          ip: req.ip,
        });
        res.json({ updated: items.length });
      } catch (err) {
        next(err);
      }
    }
  );

  // --- ASSET LIBRARY (WITH MAGIC-BYTE INSPECTION) ---
  router.get('/assets', async (_req, res, next) => {
    try {
      const assets = await db.query(
        `SELECT id, folder, filename, storage_key, mime_type, byte_size, sha256_hash, is_private, created_at
         FROM asset_library ORDER BY created_at DESC`
      );
      res.json({ assets: assets.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post('/assets', uploadMiddleware.single('file'), async (req, res, next) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Attach a file to upload' });
        return;
      }
      const inspection = inspectStudioAssetUpload(file.buffer, file.originalname);
      if (!inspection.ok) {
        res.status(400).json({ code: 'INVALID_UPLOAD_MAGIC_BYTES', error: inspection.error });
        return;
      }
      const folder = String(req.body.folder ?? 'general').replace(/[^a-z0-9_-]/gi, '');
      const sha256 = sha256Hex(file.buffer.toString('base64'));
      const storageKey = `assets/${folder || 'general'}/${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

      const inserted = await db.query(
        `INSERT INTO asset_library (folder, filename, storage_key, mime_type, byte_size, sha256_hash, uploaded_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, folder, filename, storage_key, mime_type, byte_size, sha256_hash, created_at`,
        [
          folder || 'general',
          file.originalname,
          storageKey,
          file.mimetype,
          file.size,
          sha256,
          req.auth!.userId,
        ]
      );
      await writeAuditLog(db, {
        actorId: req.auth!.userId,
        action: 'asset.uploaded',
        targetType: 'asset',
        targetId: (inserted.rows[0] as { id: string }).id,
        diff: { filename: file.originalname, byteSize: file.size },
        ip: req.ip,
      });
      res.status(201).json({ asset: inserted.rows[0] });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/assets/:id', requireOwnerStepUp, async (req, res, next) => {
    try {
      const id = String(req.params.id);
      await db.query(`DELETE FROM asset_library WHERE id = $1`, [id]);
      await writeAuditLog(db, {
        actorId: req.auth!.userId,
        action: 'asset.deleted',
        targetType: 'asset',
        targetId: id,
        ip: req.ip,
      });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
