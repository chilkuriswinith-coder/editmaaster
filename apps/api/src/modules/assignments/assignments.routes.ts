import { Router } from 'express';
import { AssignmentCreationSchema, PortfolioUrlSchema } from '@2bhk/schemas';
import { ROLES } from '@2bhk/shared';
import { z } from 'zod';
import { sha256Hex } from '../../config/crypto.js';
import type { DbClient } from '../../database/db.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { writeAuditLog } from '../../middleware/audit.js';
import { validateBody } from '../../middleware/common.js';
import { inspectUploadMagicBytes, uploadMiddleware } from '../../middleware/upload.js';

const ReviewSchema = z.object({
  status: z.enum(['in_review', 'revision_requested', 'graded']),
  score: z.number().int().min(0).max(1000).nullable(),
  comment: z.string().trim().min(5, 'Feedback comment required').max(2000),
  rubricScores: z.record(z.number()).optional(),
});

export function createAssignmentsRouter(db: DbClient) {
  const router = Router();

  router.get('/assignments', async (_req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT a.id, a.course_id, c.slug AS course_slug, c.title AS course_title,
                a.title, a.instructions, a.evaluation_criteria, a.max_score, a.due_at
         FROM assignments a
         JOIN courses c ON c.id = a.course_id
         ORDER BY a.due_at ASC`
      );
      res.json({ assignments: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/assignments',
    requireAuth(db),
    requireRole(ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN),
    validateBody(AssignmentCreationSchema),
    async (req, res, next) => {
      try {
        const body = req.body as z.infer<typeof AssignmentCreationSchema>;
        const courseRes = await db.query<{ id: string; instructor_id: string }>(
          `SELECT id, instructor_id FROM courses WHERE slug = $1`,
          [body.courseSlug]
        );
        const course = courseRes.rows[0];
        if (!course) {
          res.status(404).json({ error: 'Target course not found' });
          return;
        }
        if (!req.auth!.isOwner && course.instructor_id !== req.auth!.userId) {
          res.status(403).json({ error: 'Not assigned as instructor for this course' });
          return;
        }

        const inserted = await db.query(
          `INSERT INTO assignments (course_id, title, instructions, max_score, due_at)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, title, max_score, due_at`,
          [course.id, body.title, body.instructions, body.maxScore, body.dueAtIso]
        );
        res.status(201).json({ assignment: inserted.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  // Student submission supporting validated multipart file OR validated portfolio URL
  router.post(
    '/assignments/:id/submissions',
    requireAuth(db),
    uploadMiddleware.single('file'),
    async (req, res, next) => {
      try {
        const assignRes = await db.query<{ id: string }>(
          `SELECT id FROM assignments WHERE id = $1`,
          [req.params.id]
        );
        if (!assignRes.rows[0]) {
          res.status(404).json({ error: 'Assignment not found' });
          return;
        }

        const portfolioUrlRaw = String(req.body?.portfolioUrl ?? '').trim();
        const studentNotes = String(req.body?.studentNotes ?? '').trim().slice(0, 1000);

        if (portfolioUrlRaw) {
          const urlParsed = PortfolioUrlSchema.safeParse(portfolioUrlRaw);
          if (!urlParsed.success) {
            res.status(400).json({ error: urlParsed.error.issues[0]?.message ?? 'Invalid URL' });
            return;
          }
        }

        let uploadedFileName: string | null = null;
        let uploadedStorageKey: string | null = null;

        if (req.file) {
          const check = inspectUploadMagicBytes(req.file.buffer, req.file.originalname);
          if (!check.ok) {
            res.status(400).json({ error: check.error });
            return;
          }
          uploadedFileName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
          uploadedStorageKey = `vault://submissions/${req.auth!.userId}/${sha256Hex(uploadedFileName + Date.now()).slice(0, 12)}_${uploadedFileName}`;
        }

        if (!portfolioUrlRaw && !uploadedFileName) {
          res.status(400).json({ error: 'Provide a valid project file or https:// URL' });
          return;
        }

        const subRes = await db.query(
          `INSERT INTO submissions (assignment_id, student_id, portfolio_url, uploaded_file_name, uploaded_storage_key, student_notes, status)
           VALUES ($1, $2, $3, $4, $5, $6, 'submitted')
           ON CONFLICT (assignment_id, student_id)
           DO UPDATE SET portfolio_url = EXCLUDED.portfolio_url,
                         uploaded_file_name = EXCLUDED.uploaded_file_name,
                         uploaded_storage_key = EXCLUDED.uploaded_storage_key,
                         student_notes = EXCLUDED.student_notes,
                         status = 'submitted',
                         updated_at = NOW()
           RETURNING id, status, uploaded_file_name, portfolio_url, submitted_at`,
          [
            req.params.id,
            req.auth!.userId,
            portfolioUrlRaw || null,
            uploadedFileName,
            uploadedStorageKey,
            studentNotes,
          ]
        );

        res.status(201).json({ submission: subRes.rows[0] });
      } catch (err) {
        next(err);
      }
    }
  );

  // Strictly student-isolated read
  router.get('/submissions/me', requireAuth(db), async (req, res, next) => {
    try {
      const rows = await db.query(
        `SELECT s.id, s.assignment_id, s.portfolio_url, s.uploaded_file_name, s.status, s.score, s.submitted_at
         FROM submissions s WHERE s.student_id = $1 ORDER BY s.submitted_at DESC`,
        [req.auth!.userId]
      );
      res.json({ submissions: rows.rows });
    } catch (err) {
      next(err);
    }
  });

  // Instructor / Owner review & grading
  router.patch(
    '/submissions/:id/review',
    requireAuth(db),
    requireRole(ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN),
    validateBody(ReviewSchema),
    async (req, res, next) => {
      try {
        const body = req.body as z.infer<typeof ReviewSchema>;
        const subRes = await db.query<{
          id: string;
          max_score: number;
          instructor_id: string;
        }>(
          `SELECT s.id, a.max_score, c.instructor_id
           FROM submissions s
           JOIN assignments a ON a.id = s.assignment_id
           JOIN courses c ON c.id = a.course_id
           WHERE s.id = $1`,
          [req.params.id]
        );
        const sub = subRes.rows[0];
        if (!sub) {
          res.status(404).json({ error: 'Submission not found' });
          return;
        }
        if (!req.auth!.isOwner && sub.instructor_id !== req.auth!.userId) {
          res.status(403).json({ error: 'Not authorized to review submissions for this course' });
          return;
        }

        const boundedScore =
          body.status === 'graded' && body.score !== null
            ? Math.min(sub.max_score, Math.max(0, body.score))
            : null;

        await db.query(
          `UPDATE submissions SET status = $1, score = $2, updated_at = NOW() WHERE id = $3`,
          [body.status, boundedScore, sub.id]
        );

        await db.query(
          `INSERT INTO feedback (submission_id, instructor_id, comment, rubric_scores)
           VALUES ($1, $2, $3, $4::jsonb)`,
          [sub.id, req.auth!.userId, body.comment, JSON.stringify(body.rubricScores ?? {})]
        );

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'submission.reviewed',
          targetType: 'submission',
          targetId: sub.id,
          diff: { status: body.status, score: boundedScore },
          ip: req.ip,
        });

        res.json({ ok: true, status: body.status, score: boundedScore });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
