import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { ContentReportSchema, PortfolioUrlSchema } from '@2bhk/schemas';
import { sha256Hex } from '../../config/crypto.js';
import type { DbClient } from '../../database/db.js';
import { requireAuth } from '../../middleware/auth.js';
import { writeAuditLog } from '../../middleware/audit.js';
import { validateBody } from '../../middleware/common.js';

const EnterGiveawayBodySchema = z.object({
  acceptedRules: z.literal(true),
  confirmRegionEligibility: z.literal(true),
});

const SubmitChallengeBodySchema = z.object({
  title: z.string().trim().min(4).max(120),
  mediaUrl: PortfolioUrlSchema,
  softwareUsed: z.array(z.string().trim().min(1)).min(1),
  notes: z.string().trim().max(500).optional(),
});

const CreateCommentBodySchema = z.object({
  targetType: z.enum(['lesson', 'challenge_submission']),
  targetId: z.string().uuid(),
  body: z.string().trim().min(2).max(1500),
  attachmentName: z.string().trim().max(120).optional(),
});

const CreateReportBodySchema = z.object({
  targetType: z.enum(['challenge_submission', 'comment', 'creator']).default('challenge_submission'),
  targetId: ContentReportSchema.shape.targetId,
  reason: ContentReportSchema.shape.reason,
  details: ContentReportSchema.shape.details,
});

export function createArenaRouter(db: DbClient) {
  const router = Router();

  router.get('/giveaways', async (_req, res, next) => {
    try {
      const giveawaysRes = await db.query<{
        id: string;
        slug: string;
        title: string;
        category: string;
        banner_subtitle: string;
        prize_details: unknown;
        eligibility_rules: string;
        starts_at: string;
        ends_at: string;
        max_winners: number;
        status: string;
        seed_hash: string;
      }>(`SELECT * FROM giveaways ORDER BY created_at DESC`);

      const entriesRes = await db.query<{ giveaway_id: string }>(`SELECT giveaway_id FROM giveaway_entries`);
      const counts = new Map<string, number>();
      for (const row of entriesRes.rows) {
        counts.set(row.giveaway_id, (counts.get(row.giveaway_id) ?? 0) + 1);
      }

      const winnersRes = await db.query<{
        giveaway_id: string;
        ticket_code: string;
        username: string;
        display_name: string;
        announced_at: string;
      }>(
        `SELECT gw.giveaway_id, ge.ticket_code, p.username, p.display_name, gw.announced_at
         FROM giveaway_winners gw
         JOIN giveaway_entries ge ON ge.id = gw.entry_id
         LEFT JOIN profiles p ON p.user_id = gw.user_id`
      );

      res.json({
        giveaways: giveawaysRes.rows.map((g) => ({
          ...g,
          entryCount: counts.get(g.id) ?? 0,
          winners: winnersRes.rows.filter((w) => w.giveaway_id === g.id),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/giveaways/me', requireAuth(db), async (req, res, next) => {
    try {
      const myEntries = await db.query(
        `SELECT ge.id, ge.giveaway_id, ge.ticket_code, ge.created_at,
                g.slug, g.title, g.category, g.status, g.ends_at
         FROM giveaway_entries ge
         JOIN giveaways g ON g.id = ge.giveaway_id
         WHERE ge.user_id = $1
         ORDER BY ge.created_at DESC`,
        [req.auth!.userId]
      );
      const myWins = await db.query(
        `SELECT gw.giveaway_id, gw.announced_at, gw.audit_proof
         FROM giveaway_winners gw WHERE gw.user_id = $1`,
        [req.auth!.userId]
      );
      res.json({ entries: myEntries.rows, wins: myWins.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/giveaways/:idOrSlug/enter',
    requireAuth(db),
    validateBody(EnterGiveawayBodySchema),
    async (req, res, next) => {
      try {
        const key = String(req.params.idOrSlug);
        const giveawayRes = await db.query<{
          id: string;
          title: string;
          status: string;
          ends_at: string;
        }>(
          `SELECT id, title, status, ends_at FROM giveaways WHERE slug = $1 OR CAST(id AS TEXT) = $1 LIMIT 1`,
          [key]
        );
        const giveaway = giveawayRes.rows[0];
        if (!giveaway) {
          res.status(404).json({ error: 'Giveaway not found' });
          return;
        }
        if (giveaway.status === 'COMPLETED' || new Date(giveaway.ends_at).getTime() <= Date.now()) {
          res.status(400).json({ error: 'This giveaway has closed' });
          return;
        }

        const existing = await db.query<{ id: string }>(
          `SELECT id FROM giveaway_entries WHERE giveaway_id = $1 AND user_id = $2`,
          [giveaway.id, req.auth!.userId]
        );
        if (existing.rows.length > 0) {
          res.status(409).json({
            code: 'DUPLICATE_ENTRY',
            error: 'Duplicate entry blocked: one official ticket per verified account.',
          });
          return;
        }

        const ticketCode = `2BHK-TKT-${randomBytes(4).toString('hex').toUpperCase()}`;
        const ipHash = sha256Hex(req.ip ?? 'local').slice(0, 16);

        const inserted = await db.query<{ id: string; ticket_code: string; created_at: string }>(
          `INSERT INTO giveaway_entries (giveaway_id, user_id, ticket_code, ip_hash)
           VALUES ($1, $2, $3, $4)
           RETURNING id, ticket_code, created_at`,
          [giveaway.id, req.auth!.userId, ticketCode, ipHash]
        );

        await db.query(
          `INSERT INTO notifications (user_id, category, title, body, link)
           VALUES ($1, 'giveaway', $2, $3, '/student/giveaways')`,
          [
            req.auth!.userId,
            `Ticket Issued: ${ticketCode}`,
            `You are entered into ${giveaway.title}. Auditable draw occurs after closing.`,
          ]
        );

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'giveaway.entry_created',
          targetType: 'giveaway',
          targetId: giveaway.id,
          diff: { ticketCode },
          ip: req.ip,
        });

        res.status(201).json({ entry: inserted.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/challenges', async (_req, res, next) => {
    try {
      const challenges = await db.query(`SELECT * FROM challenges ORDER BY created_at DESC`);
      const submissions = await db.query(
        `SELECT cs.id, cs.challenge_id, cs.title, cs.media_url, cs.software_used,
                cs.likes_count, cs.votes_count, cs.created_at,
                p.username, p.display_name, p.headline
         FROM challenge_submissions cs
         JOIN profiles p ON p.user_id = cs.user_id
         WHERE cs.moderation_status = 'approved'
         ORDER BY cs.votes_count DESC, cs.likes_count DESC, cs.created_at DESC`
      );
      res.json({
        challenges: challenges.rows.map((c) => ({
          ...c,
          submissions: submissions.rows.filter((s) => (s as { challenge_id: string }).challenge_id === (c as { id: string }).id),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/challenges/:idOrSlug/submit',
    requireAuth(db),
    validateBody(SubmitChallengeBodySchema),
    async (req, res, next) => {
      try {
        const key = String(req.params.idOrSlug);
        const challengeRes = await db.query<{ id: string; status: string }>(
          `SELECT id, status FROM challenges WHERE slug = $1 OR CAST(id AS TEXT) = $1 LIMIT 1`,
          [key]
        );
        const challenge = challengeRes.rows[0];
        if (!challenge) {
          res.status(404).json({ error: 'Challenge not found' });
          return;
        }
        if (challenge.status !== 'ACTIVE') {
          res.status(400).json({ error: 'This creative challenge is no longer accepting submissions' });
          return;
        }

        const { title, mediaUrl, softwareUsed } = req.body as z.infer<
          typeof SubmitChallengeBodySchema
        >;
        const inserted = await db.query(
          `INSERT INTO challenge_submissions (challenge_id, user_id, title, media_url, software_used)
           VALUES ($1, $2, $3, $4, $5::jsonb)
           RETURNING *`,
          [challenge.id, req.auth!.userId, title, mediaUrl, JSON.stringify(softwareUsed)]
        );

        res.status(201).json({ submission: inserted.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post('/submissions/:id/like', requireAuth(db), async (req, res, next) => {
    try {
      const subId = String(req.params.id);
      const existing = await db.query<{ id: string }>(
        `SELECT id FROM likes WHERE user_id = $1 AND target_type = 'challenge_submission' AND target_id = $2`,
        [req.auth!.userId, subId]
      );
      if (existing.rows.length > 0) {
        await db.query(`DELETE FROM likes WHERE id = $1`, [existing.rows[0].id]);
        await db.query(
          `UPDATE challenge_submissions
           SET likes_count = CASE WHEN likes_count > 0 THEN likes_count - 1 ELSE 0 END
           WHERE id = $1`,
          [subId]
        );
        res.json({ liked: false });
        return;
      }

      await db.query(
        `INSERT INTO likes (user_id, target_type, target_id) VALUES ($1, 'challenge_submission', $2)`,
        [req.auth!.userId, subId]
      );
      await db.query(
        `UPDATE challenge_submissions SET likes_count = likes_count + 1 WHERE id = $1`,
        [subId]
      );
      res.status(201).json({ liked: true });
    } catch (err) {
      next(err);
    }
  });

  router.post('/submissions/:id/vote', requireAuth(db), async (req, res, next) => {
    try {
      const subId = String(req.params.id);
      const existing = await db.query<{ id: string }>(
        `SELECT id FROM likes WHERE user_id = $1 AND target_type = 'challenge_vote' AND target_id = $2`,
        [req.auth!.userId, subId]
      );
      if (existing.rows.length > 0) {
        res.status(409).json({ error: 'You have already cast your official vote for this entry' });
        return;
      }

      await db.query(
        `INSERT INTO likes (user_id, target_type, target_id) VALUES ($1, 'challenge_vote', $2)`,
        [req.auth!.userId, subId]
      );
      await db.query(
        `UPDATE challenge_submissions SET votes_count = votes_count + 1 WHERE id = $1`,
        [subId]
      );
      res.status(201).json({ voted: true });
    } catch (err) {
      next(err);
    }
  });

  router.get('/comments', async (req, res, next) => {
    try {
      const targetType = String(req.query.targetType ?? '');
      const targetId = String(req.query.targetId ?? '');
      if (!targetType || !targetId) {
        res.status(400).json({ error: 'targetType and targetId are required' });
        return;
      }
      const rows = await db.query(
        `SELECT c.id, c.body, c.hashtags, c.attachment_name, c.created_at,
                p.username, p.display_name
         FROM comments c
         JOIN profiles p ON p.user_id = c.user_id
         WHERE c.target_type = $1 AND c.target_id = $2 AND c.is_hidden = false
         ORDER BY c.created_at DESC`,
        [targetType, targetId]
      );
      res.json({ comments: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/comments',
    requireAuth(db),
    validateBody(CreateCommentBodySchema),
    async (req, res, next) => {
      try {
        const { targetType, targetId, body, attachmentName } = req.body as z.infer<
          typeof CreateCommentBodySchema
        >;
        const hashtags = Array.from(new Set(body.match(/#[a-zA-Z0-9_]+/g) ?? []));
        const inserted = await db.query(
          `INSERT INTO comments (user_id, target_type, target_id, body, hashtags, attachment_name)
           VALUES ($1, $2, $3, $4, $5::jsonb, $6)
           RETURNING *`,
          [
            req.auth!.userId,
            targetType,
            targetId,
            body,
            JSON.stringify(hashtags),
            attachmentName ?? null,
          ]
        );
        res.status(201).json({ comment: inserted.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/reports',
    requireAuth(db),
    validateBody(CreateReportBodySchema),
    async (req, res, next) => {
      try {
        const { targetType, targetId, reason, details } = req.body as z.infer<
          typeof CreateReportBodySchema
        >;
        const inserted = await db.query(
          `INSERT INTO content_reports (reporter_id, target_type, target_id, reason, details)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, status, created_at`,
          [req.auth!.userId, targetType, targetId, reason, details]
        );
        res.status(201).json({ report: inserted.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/community/creators', async (_req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT p.user_id, p.username, p.display_name, p.headline, p.bio, p.skill_level, p.social_links
         FROM profiles p
         JOIN users u ON u.id = p.user_id
         WHERE p.portfolio_public = true AND u.status = 'active'
         ORDER BY p.created_at DESC`
      );
      res.json({ creators: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  router.get('/community/creators/:username', async (req, res, next) => {
    try {
      const profileRes = await db.query<{
        user_id: string;
        username: string;
        display_name: string;
        headline: string;
        bio: string;
        skill_level: string;
        portfolio_public: boolean;
        social_links: unknown;
      }>(`SELECT * FROM profiles WHERE username = $1 LIMIT 1`, [String(req.params.username)]);
      const profile = profileRes.rows[0];
      if (!profile || !profile.portfolio_public) {
        res.status(404).json({ error: 'Public creator portfolio not found' });
        return;
      }
      const works = await db.query(
        `SELECT id, title, media_url, software_used, likes_count, votes_count, created_at
         FROM challenge_submissions
         WHERE user_id = $1 AND moderation_status = 'approved'
         ORDER BY created_at DESC`,
        [profile.user_id]
      );
      res.json({ creator: profile, showcase: works.rows });
    } catch (err) {
      next(err);
    }
  });

  router.get('/notifications', requireAuth(db), async (req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT id, category, title, body, link, read_at, created_at
         FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
        [req.auth!.userId]
      );
      res.json({ notifications: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/notifications/:id/read', requireAuth(db), async (req, res, next) => {
    try {
      const updated = await db.query(
        `UPDATE notifications SET read_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING id, read_at`,
        [String(req.params.id), req.auth!.userId]
      );
      if (!updated.rows.length) {
        res.status(404).json({ error: 'Notification not found' });
        return;
      }
      res.json({ notification: updated.rows[0] });
    } catch (err) {
      next(err);
    }
  });

  router.get('/certificates', requireAuth(db), async (req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT c.id, c.verification_code, c.issued_at, co.slug, co.title, co.level
         FROM certificates c
         JOIN courses co ON co.id = c.course_id
         WHERE c.user_id = $1
         ORDER BY c.issued_at DESC`,
        [req.auth!.userId]
      );
      res.json({ certificates: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  router.get('/certificates/verify/:code', async (req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT c.verification_code, c.issued_at, co.title AS course_title, p.display_name AS student_name, p.username
         FROM certificates c
         JOIN courses co ON co.id = c.course_id
         JOIN profiles p ON p.user_id = c.user_id
         WHERE c.verification_code = $1`,
        [String(req.params.code)]
      );
      if (!rows.rows.length) {
        res.status(404).json({ valid: false, error: 'Certificate verification code not found' });
        return;
      }
      res.json({ valid: true, certificate: rows.rows[0] });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
