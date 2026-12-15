import { Router } from 'express';
import { randomInt } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { LoginSchema, PasswordRecoverySchema, RegisterSchema } from '@2bhk/schemas';
import { ROLES } from '@2bhk/shared';
import {
  hashPassword,
  sha256Hex,
  verifyPassword,
  verifyTotpCode,
  decryptSensitiveString,
  generateBase32Secret,
  encryptSensitiveString,
} from '../../config/crypto.js';
import { env } from '../../config/env.js';
import type { DbClient } from '../../database/db.js';
import {
  requireAuth,
  signAccessToken,
  signRefreshToken,
} from '../../middleware/auth.js';
import { writeAuditLog } from '../../middleware/audit.js';
import { authLimiter, validateBody } from '../../middleware/common.js';
import { z } from 'zod';

const MfaVerifySchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter a 6-digit TOTP code'),
});

const VerifyEmailSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter a 6-digit verification code'),
});

export function createAuthRouter(db: DbClient) {
  const router = Router();

  router.post(
    '/register',
    authLimiter,
    validateBody(RegisterSchema),
    async (req, res, next) => {
      try {
        const { fullName, username, email, password } = req.body as z.infer<
          typeof RegisterSchema
        >;
        const cleanEmail = email.toLowerCase();

        const existing = await db.query<{ id: string }>(
          `SELECT id FROM users WHERE email = $1`,
          [cleanEmail]
        );
        if (existing.rows.length > 0) {
          res.status(409).json({ error: 'An account with this email already exists' });
          return;
        }

        const handleExists = await db.query<{ user_id: string }>(
          `SELECT user_id FROM profiles WHERE username = $1`,
          [username]
        );
        if (handleExists.rows.length > 0) {
          res.status(409).json({ error: 'Creator handle already taken' });
          return;
        }

        const passwordHash = await hashPassword(password);
        const verifyCode = String(randomInt(100000, 999999));

        const userRes = await db.query<{ id: string }>(
          `INSERT INTO users (email, password_hash, is_owner, verification_code_hash)
           VALUES ($1, $2, false, $3)
           RETURNING id`,
          [cleanEmail, passwordHash, sha256Hex(verifyCode)]
        );
        const userId = userRes.rows[0].id;

        const studentRoleRes = await db.query<{ id: string }>(
          `SELECT id FROM roles WHERE slug = $1`,
          [ROLES.STUDENT]
        );
        if (studentRoleRes.rows[0]) {
          await db.query(
            `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`,
            [userId, studentRoleRes.rows[0].id]
          );
        }

        await db.query(
          `INSERT INTO profiles (user_id, username, display_name, skill_level)
           VALUES ($1, $2, $3, 'Beginner')`,
          [userId, username, fullName]
        );

        const refreshRaw = `${userId}.${Date.now()}.${randomInt(100000, 999999)}`;
        const sessRes = await db.query<{ id: string }>(
          `INSERT INTO admin_sessions (user_id, refresh_token_hash, ip_hash, user_agent, expires_at)
           VALUES ($1, $2, $3, $4, NOW() + INTERVAL '7 days')
           RETURNING id`,
          [
            userId,
            sha256Hex(refreshRaw),
            sha256Hex(req.ip ?? 'local').slice(0, 16),
            req.headers['user-agent'] ?? 'unknown',
          ]
        );

        const accessToken = signAccessToken({
          sub: userId,
          sid: sessRes.rows[0].id,
          mfaVerified: false,
        });
        const refreshToken = signRefreshToken({ sub: userId, sid: sessRes.rows[0].id });

        res.cookie('refresh_token', refreshToken, {
          httpOnly: true,
          sameSite: 'strict',
          secure: env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        await writeAuditLog(db, {
          actorId: userId,
          action: 'user.registered',
          targetType: 'user',
          targetId: userId,
          diff: { role: ROLES.STUDENT },
          ip: req.ip,
        });

        res.status(201).json({
          accessToken,
          user: {
            id: userId,
            email: cleanEmail,
            fullName,
            username,
            role: ROLES.STUDENT,
            emailVerified: false,
          },
          devVerificationHint: env.NODE_ENV !== 'production' ? verifyCode : undefined,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/login',
    authLimiter,
    validateBody(LoginSchema),
    async (req, res, next) => {
      try {
        const { email, password } = req.body as z.infer<typeof LoginSchema>;
        const cleanEmail = email.toLowerCase();

        const userRes = await db.query<{
          id: string;
          email: string;
          password_hash: string;
          is_owner: boolean;
          mfa_enabled: boolean;
          email_verified_at: string | null;
          status: string;
        }>(
          `SELECT id, email, password_hash, is_owner, mfa_enabled, email_verified_at, status
           FROM users WHERE email = $1 AND deleted_at IS NULL`,
          [cleanEmail]
        );

        const user = userRes.rows[0];
        if (!user || !(await verifyPassword(password, user.password_hash))) {
          res.status(401).json({ error: 'Invalid email or password' });
          return;
        }
        if (user.status !== 'active') {
          res.status(403).json({ error: 'Account is suspended or inactive' });
          return;
        }

        const profileRes = await db.query<{ username: string; display_name: string }>(
          `SELECT username, display_name FROM profiles WHERE user_id = $1`,
          [user.id]
        );
        const roleRes = await db.query<{ slug: string }>(
          `SELECT r.slug FROM roles r JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = $1`,
          [user.id]
        );
        const roles = roleRes.rows.map((r) => r.slug);
        const primaryRole = user.is_owner
          ? ROLES.OWNER_ADMIN
          : roles.includes(ROLES.INSTRUCTOR)
            ? ROLES.INSTRUCTOR
            : ROLES.STUDENT;

        const sessRes = await db.query<{ id: string }>(
          `INSERT INTO admin_sessions (user_id, refresh_token_hash, ip_hash, user_agent, expires_at)
           VALUES ($1, $2, $3, $4, NOW() + INTERVAL '7 days')
           RETURNING id`,
          [
            user.id,
            sha256Hex(`${user.id}:${Date.now()}`),
            sha256Hex(req.ip ?? 'local').slice(0, 16),
            req.headers['user-agent'] ?? 'unknown',
          ]
        );

        await db.query(`UPDATE users SET last_login_at = NOW() WHERE id = $1`, [user.id]);

        const mfaRequired = Boolean(user.is_owner && user.mfa_enabled);
        const accessToken = signAccessToken({
          sub: user.id,
          sid: sessRes.rows[0].id,
          mfaVerified: !mfaRequired,
        });
        const refreshToken = signRefreshToken({ sub: user.id, sid: sessRes.rows[0].id });

        res.cookie('refresh_token', refreshToken, {
          httpOnly: true,
          sameSite: 'strict',
          secure: env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        await writeAuditLog(db, {
          actorId: user.id,
          action: 'auth.login',
          targetType: 'session',
          targetId: sessRes.rows[0].id,
          diff: { isOwner: user.is_owner, mfaRequired },
          ip: req.ip,
        });

        res.json({
          accessToken,
          mfaRequired,
          user: {
            id: user.id,
            email: user.email,
            fullName: profileRes.rows[0]?.display_name ?? user.email,
            username: profileRes.rows[0]?.username ?? 'creator',
            role: primaryRole,
            isOwner: user.is_owner,
            emailVerified: Boolean(user.email_verified_at),
          },
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/mfa/verify',
    authLimiter,
    requireAuth(db),
    validateBody(MfaVerifySchema),
    async (req, res, next) => {
      try {
        const { code } = req.body as z.infer<typeof MfaVerifySchema>;
        const userRes = await db.query<{ totp_secret_enc: string | null }>(
          `SELECT totp_secret_enc FROM users WHERE id = $1`,
          [req.auth!.userId]
        );
        const encrypted = userRes.rows[0]?.totp_secret_enc;
        if (!encrypted) {
          res.status(400).json({ error: 'MFA is not configured on this account' });
          return;
        }
        const secret = decryptSensitiveString(encrypted);
        if (!verifyTotpCode(secret, code)) {
          await writeAuditLog(db, {
            actorId: req.auth!.userId,
            action: 'auth.mfa_failed',
            targetType: 'session',
            targetId: req.auth!.sessionId,
            ip: req.ip,
          });
          res.status(401).json({ error: 'Invalid TOTP authentication code' });
          return;
        }

        await db.query(
          `UPDATE admin_sessions SET step_up_verified_until = NOW() + INTERVAL '10 minutes' WHERE id = $1`,
          [req.auth!.sessionId]
        );

        const accessToken = signAccessToken({
          sub: req.auth!.userId,
          sid: req.auth!.sessionId,
          mfaVerified: true,
        });

        await writeAuditLog(db, {
          actorId: req.auth!.userId,
          action: 'auth.mfa_verified',
          targetType: 'session',
          targetId: req.auth!.sessionId,
          ip: req.ip,
        });

        res.json({ accessToken, mfaVerified: true, stepUpMinutes: 10 });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/mfa/setup',
    requireAuth(db),
    async (req, res, next) => {
      try {
        if (!req.auth!.isOwner) {
          res.status(403).json({ error: 'Owner account only' });
          return;
        }
        const secret = generateBase32Secret();
        const enc = encryptSensitiveString(secret);
        await db.query(
          `UPDATE users SET totp_secret_enc = $1, mfa_enabled = true WHERE id = $2`,
          [enc, req.auth!.userId]
        );
        res.json({
          secret,
          otpauthUri: `otpauth://totp/THE%202BHK%20VERSE:${encodeURIComponent(req.auth!.email)}?secret=${secret}&issuer=THE%202BHK%20VERSE`,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/verify-email',
    requireAuth(db),
    validateBody(VerifyEmailSchema),
    async (req, res, next) => {
      try {
        const { code } = req.body as z.infer<typeof VerifyEmailSchema>;
        const userRes = await db.query<{ verification_code_hash: string | null }>(
          `SELECT verification_code_hash FROM users WHERE id = $1`,
          [req.auth!.userId]
        );
        const storedHash = userRes.rows[0]?.verification_code_hash;
        if (!storedHash || sha256Hex(code) !== storedHash) {
          res.status(400).json({ error: 'Invalid verification code' });
          return;
        }
        await db.query(
          `UPDATE users SET email_verified_at = NOW(), verification_code_hash = NULL WHERE id = $1`,
          [req.auth!.userId]
        );
        res.json({ verified: true });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/forgot-password',
    authLimiter,
    validateBody(PasswordRecoverySchema),
    async (req, res, next) => {
      try {
        const { email } = req.body as z.infer<typeof PasswordRecoverySchema>;
        const clean = email.toLowerCase();
        const resetToken = `${randomInt(100000, 999999)}-${Date.now()}`;
        await db.query(
          `UPDATE users SET reset_token_hash = $1, reset_token_expires_at = NOW() + INTERVAL '30 minutes' WHERE email = $2`,
          [sha256Hex(resetToken), clean]
        );
        res.json({
          message: 'If an account matches that email, recovery instructions have been queued.',
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post('/refresh', async (req, res) => {
    const cookieToken = req.cookies?.refresh_token as string | undefined;
    if (!cookieToken) {
      res.status(401).json({ error: 'Refresh cookie missing' });
      return;
    }
    try {
      const payload = jwt.verify(cookieToken, env.JWT_REFRESH_SECRET) as {
        sub: string;
        sid: string;
      };
      const sess = await db.query<{ revoked_at: string | null; expires_at: string }>(
        `SELECT revoked_at, expires_at FROM admin_sessions WHERE id = $1 AND user_id = $2`,
        [payload.sid, payload.sub]
      );
      if (
        !sess.rows[0] ||
        sess.rows[0].revoked_at !== null ||
        new Date(sess.rows[0].expires_at).getTime() <= Date.now()
      ) {
        res.status(401).json({ error: 'Session revoked or expired' });
        return;
      }
      const accessToken = signAccessToken({ sub: payload.sub, sid: payload.sid });
      res.json({ accessToken });
    } catch {
      res.status(401).json({ error: 'Invalid refresh token' });
    }
  });

  router.post('/logout', requireAuth(db), async (req, res, next) => {
    try {
      await db.query(`UPDATE admin_sessions SET revoked_at = NOW() WHERE id = $1`, [
        req.auth!.sessionId,
      ]);
      res.clearCookie('refresh_token');
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth(db), async (req, res, next) => {
    try {
      const prof = await db.query<{
        username: string;
        display_name: string;
        headline: string;
        bio: string;
        skill_level: string;
        portfolio_public: boolean;
      }>(
        `SELECT username, display_name, headline, bio, skill_level, portfolio_public FROM profiles WHERE user_id = $1`,
        [req.auth!.userId]
      );
      res.json({
        user: {
          ...req.auth,
          profile: prof.rows[0] ?? null,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
