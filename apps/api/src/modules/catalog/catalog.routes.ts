import { Router } from 'express';
import { createHmac } from 'node:crypto';
import { z } from 'zod';
import { env } from '../../config/env.js';
import type { DbClient } from '../../database/db.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/common.js';

const ProgressSchema = z.object({
  watchedSeconds: z.number().int().min(0).max(86400),
});

const BookmarkSchema = z.object({
  timestampSeconds: z.number().int().min(0).max(86400),
  label: z.string().trim().min(1).max(120),
});

const NoteSchema = z.object({
  timestampSeconds: z.number().int().min(0).max(86400),
  content: z.string().trim().min(1).max(2000),
});

export function createCatalogRouter(db: DbClient) {
  const router = Router();

  // Public site bootstrap: returns ONLY published non-sensitive settings & active theme
  router.get('/site/bootstrap', async (_req, res, next) => {
    try {
      const themeRes = await db.query<{ slug: string; name: string; published_tokens: unknown }>(
        `SELECT slug, name, published_tokens FROM theme_configs WHERE is_active = true LIMIT 1`
      );
      const settingsRes = await db.query<{ key: string; public_value: unknown }>(
        `SELECT key, public_value FROM site_settings`
      );
      const navRes = await db.query(
        `SELECT location, group_label, label, href, position FROM navigation_items WHERE is_enabled = true ORDER BY position ASC`
      );
      const homeRes = await db.query<{ seo_meta: unknown; published_layout: unknown }>(
        `SELECT seo_meta, published_layout FROM page_content WHERE page_key = 'home'`
      );

      res.json({
        activeTheme: themeRes.rows[0] ?? null,
        settings: Object.fromEntries(
          settingsRes.rows.map((r) => [r.key, r.public_value])
        ),
        navigation: navRes.rows,
        home: homeRes.rows[0] ?? null,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/themes/active', async (_req, res, next) => {
    try {
      const resTheme = await db.query(
        `SELECT slug, name, published_tokens FROM theme_configs WHERE is_active = true LIMIT 1`
      );
      res.json({ theme: resTheme.rows[0] ?? null });
    } catch (err) {
      next(err);
    }
  });

  router.get('/categories', async (_req, res, next) => {
    try {
      const cats = await db.query(
        `SELECT id, slug, name, short_code, discipline, tagline, intro, accent_hex, sort_order
         FROM categories ORDER BY sort_order ASC`
      );
      res.json({ categories: cats.rows });
    } catch (err) {
      next(err);
    }
  });

  router.get('/categories/:slug', async (req, res, next) => {
    try {
      const cat = await db.query(
        `SELECT id, slug, name, short_code, discipline, tagline, intro, accent_hex
         FROM categories WHERE slug = $1`,
        [req.params.slug]
      );
      if (!cat.rows[0]) {
        res.status(404).json({ error: 'Software category not found' });
        return;
      }
      const courses = await db.query(
        `SELECT c.id, c.slug, c.title, c.subtitle, c.level, c.duration_seconds, c.price_inr, c.anchor_price_inr, c.rating_avg, c.enrollment_count
         FROM courses c
         JOIN course_categories cc ON cc.course_id = c.id
         WHERE cc.category_id = $1 AND c.is_published = true AND c.deleted_at IS NULL`,
        [cat.rows[0].id]
      );
      res.json({ category: cat.rows[0], courses: courses.rows });
    } catch (err) {
      next(err);
    }
  });

  router.get('/courses', async (req, res, next) => {
    try {
      const search = String(req.query.search ?? '').trim().toLowerCase();
      const level = String(req.query.level ?? '').trim();
      const page = Math.max(1, Number(req.query.page ?? 1));
      const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));
      const offset = (page - 1) * limit;

      const all = await db.query<{
        id: string;
        slug: string;
        title: string;
        subtitle: string;
        level: string;
        duration_seconds: number;
        price_inr: number;
        anchor_price_inr: number;
        rating_avg: string;
        enrollment_count: number;
        accent_hex: string;
      }>(
        `SELECT id, slug, title, subtitle, level, duration_seconds, price_inr, anchor_price_inr, rating_avg, enrollment_count, accent_hex
         FROM courses WHERE is_published = true AND deleted_at IS NULL ORDER BY created_at DESC`
      );

      const filtered = all.rows.filter((c) => {
        if (level && c.level !== level) return false;
        if (
          search &&
          !c.title.toLowerCase().includes(search) &&
          !c.subtitle.toLowerCase().includes(search)
        ) {
          return false;
        }
        return true;
      });

      res.json({
        courses: filtered.slice(offset, offset + limit),
        pagination: {
          page,
          limit,
          total: filtered.length,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/courses/:slug', async (req, res, next) => {
    try {
      const courseRes = await db.query(
        `SELECT id, slug, title, subtitle, overview, level, duration_seconds, price_inr, anchor_price_inr, language, accent_hex, deliverables, rating_avg, enrollment_count
         FROM courses WHERE slug = $1 AND is_published = true AND deleted_at IS NULL`,
        [req.params.slug]
      );
      const course = courseRes.rows[0];
      if (!course) {
        res.status(404).json({ error: 'Course not found' });
        return;
      }
      const modules = await db.query(
        `SELECT id, title, position FROM modules WHERE course_id = $1 ORDER BY position ASC`,
        [course.id]
      );
      const lessons = await db.query(
        `SELECT l.id, l.module_id, l.chapter_label, l.title, l.lesson_type, l.duration_seconds, l.is_free_preview, l.position
         FROM lessons l
         JOIN modules m ON m.id = l.module_id
         WHERE m.course_id = $1 ORDER BY l.position ASC`,
        [course.id]
      );
      // Notice: video_asset_key is NEVER exposed on public course details!
      res.json({ course, modules: modules.rows, lessons: lessons.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post('/courses/:id/enroll', requireAuth(db), async (req, res, next) => {
    try {
      const course = await db.query(`SELECT id FROM courses WHERE id = $1`, [req.params.id]);
      if (!course.rows[0]) {
        res.status(404).json({ error: 'Course not found' });
        return;
      }
      await db.query(
        `INSERT INTO enrollments (user_id, course_id, plan_tier, status)
         VALUES ($1, $2, 'ELITE', 'active')
         ON CONFLICT (user_id, course_id) DO UPDATE SET status = 'active'`,
        [req.auth!.userId, req.params.id]
      );
      res.status(201).json({ enrolled: true });
    } catch (err) {
      next(err);
    }
  });

  // Protected signed playback token endpoint — verifies enrollment or free preview before issuing short-lived token
  router.get('/lessons/:id/playback-token', requireAuth(db), async (req, res, next) => {
    try {
      const lessonRes = await db.query<{
        id: string;
        is_free_preview: boolean;
        course_id: string;
        duration_seconds: number;
      }>(
        `SELECT l.id, l.is_free_preview, m.course_id, l.duration_seconds
         FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = $1`,
        [req.params.id]
      );
      const lesson = lessonRes.rows[0];
      if (!lesson) {
        res.status(404).json({ error: 'Lesson not found' });
        return;
      }

      if (!lesson.is_free_preview && !req.auth!.isOwner) {
        const enrolled = await db.query(
          `SELECT id FROM enrollments WHERE user_id = $1 AND course_id = $2 AND status = 'active'`,
          [req.auth!.userId, lesson.course_id]
        );
        if (!enrolled.rows[0]) {
          res.status(403).json({ error: 'Enrollment required to access this lesson stream' });
          return;
        }
      }

      const exp = Math.floor(Date.now() / 1000) + 900;
      const sig = createHmac('sha256', env.JWT_ACCESS_SECRET)
        .update(`${lesson.id}:${req.auth!.userId}:${exp}`)
        .digest('hex');

      res.json({
        lessonId: lesson.id,
        provider: env.VIDEO_PROVIDER,
        playbackToken: `${exp}.${sig}`,
        expiresAtIso: new Date(exp * 1000).toISOString(),
        watermarkIdentity: `${req.auth!.email} · ID:${req.auth!.userId.slice(0, 8)}`,
      });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/lessons/:id/progress',
    requireAuth(db),
    validateBody(ProgressSchema),
    async (req, res, next) => {
      try {
        const { watchedSeconds } = req.body as z.infer<typeof ProgressSchema>;
        await db.query(
          `INSERT INTO lesson_progress (user_id, lesson_id, watched_seconds)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, lesson_id)
           DO UPDATE SET watched_seconds = EXCLUDED.watched_seconds, updated_at = NOW()`,
          [req.auth!.userId, req.params.id, watchedSeconds]
        );
        res.json({ ok: true, watchedSeconds });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post('/lessons/:id/complete', requireAuth(db), async (req, res, next) => {
    try {
      await db.query(
        `INSERT INTO lesson_progress (user_id, lesson_id, completed, completed_at)
         VALUES ($1, $2, true, NOW())
         ON CONFLICT (user_id, lesson_id)
         DO UPDATE SET completed = true, completed_at = NOW(), updated_at = NOW()`,
        [req.auth!.userId, req.params.id]
      );
      res.json({ completed: true });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/lessons/:id/bookmarks',
    requireAuth(db),
    validateBody(BookmarkSchema),
    async (req, res, next) => {
      try {
        const { timestampSeconds, label } = req.body as z.infer<typeof BookmarkSchema>;
        const row = await db.query(
          `INSERT INTO bookmarks (user_id, lesson_id, timestamp_seconds, label)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, lesson_id, timestamp_seconds)
           DO UPDATE SET label = EXCLUDED.label
           RETURNING id, timestamp_seconds, label`,
          [req.auth!.userId, req.params.id, timestampSeconds, label]
        );
        res.status(201).json({ bookmark: row.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/lessons/:id/notes',
    requireAuth(db),
    validateBody(NoteSchema),
    async (req, res, next) => {
      try {
        const { timestampSeconds, content } = req.body as z.infer<typeof NoteSchema>;
        const row = await db.query(
          `INSERT INTO notes (user_id, lesson_id, timestamp_seconds, content)
           VALUES ($1, $2, $3, $4)
           RETURNING id, timestamp_seconds, content`,
          [req.auth!.userId, req.params.id, timestampSeconds, content]
        );
        res.status(201).json({ note: row.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
