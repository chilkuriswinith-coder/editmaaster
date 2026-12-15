import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { UserRole } from '@2bhk/shared';
import { env } from '../config/env.js';
import type { DbClient } from '../database/db.js';

export interface AuthContext {
  userId: string;
  sessionId: string;
  email: string;
  isOwner: boolean;
  mfaEnabled: boolean;
  mfaVerified: boolean;
  roles: UserRole[];
  stepUpValid: boolean;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export interface AccessTokenClaims {
  sub: string;
  sid: string;
  mfaVerified?: boolean;
}

export function signAccessToken(claims: AccessTokenClaims): string {
  return jwt.sign(claims, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

export function signRefreshToken(claims: { sub: string; sid: string }): string {
  return jwt.sign(claims, env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function requireAuth(db: DbClient) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const header = req.headers.authorization;
      if (!header?.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const token = header.slice(7).trim();
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenClaims;

      const userRes = await db.query<{
        id: string;
        email: string;
        is_owner: boolean;
        mfa_enabled: boolean;
        status: string;
      }>(`SELECT id, email, is_owner, mfa_enabled, status FROM users WHERE id = $1 AND deleted_at IS NULL`, [
        decoded.sub,
      ]);

      const user = userRes.rows[0];
      if (!user || user.status !== 'active') {
        res.status(401).json({ error: 'Invalid or inactive account' });
        return;
      }

      const sessRes = await db.query<{
        id: string;
        revoked_at: string | null;
        expires_at: string;
        step_up_verified_until: string | null;
      }>(
        `SELECT id, revoked_at, expires_at, step_up_verified_until
         FROM admin_sessions WHERE id = $1 AND user_id = $2`,
        [decoded.sid, user.id]
      );

      const session = sessRes.rows[0];
      if (
        !session ||
        session.revoked_at !== null ||
        new Date(session.expires_at).getTime() <= Date.now()
      ) {
        res.status(401).json({ error: 'Session expired or revoked' });
        return;
      }

      const roleRows = await db.query<{ slug: UserRole }>(
        `SELECT r.slug FROM roles r
         JOIN user_roles ur ON ur.role_id = r.id
         WHERE ur.user_id = $1`,
        [user.id]
      );

      const stepUpValid = Boolean(
        session.step_up_verified_until &&
          new Date(session.step_up_verified_until).getTime() > Date.now()
      );

      req.auth = {
        userId: user.id,
        sessionId: session.id,
        email: user.email,
        isOwner: Boolean(user.is_owner),
        mfaEnabled: Boolean(user.mfa_enabled),
        mfaVerified: Boolean(decoded.mfaVerified),
        roles: roleRows.rows.map((r) => r.slug),
        stepUpValid,
      };

      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired access token' });
    }
  };
}

export function requireRole(...allowed: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (req.auth.isOwner) {
      next();
      return;
    }
    const hasRole = allowed.some((role) => req.auth!.roles.includes(role));
    if (!hasRole) {
      res.status(403).json({ error: 'Insufficient role permissions' });
      return;
    }
    next();
  };
}

export function requireOwner(req: Request, res: Response, next: NextFunction): void {
  if (!req.auth) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  if (!req.auth.isOwner) {
    res.status(403).json({ error: 'Owner administrator access only' });
    return;
  }
  if (req.auth.mfaEnabled && !req.auth.mfaVerified) {
    res.status(403).json({ code: 'MFA_REQUIRED', error: 'Owner MFA verification required' });
    return;
  }
  next();
}

export function requireOwnerStepUp(req: Request, res: Response, next: NextFunction): void {
  if (!req.auth?.isOwner) {
    res.status(403).json({ error: 'Owner administrator access only' });
    return;
  }
  if (req.auth.mfaEnabled && !req.auth.stepUpValid) {
    res.status(403).json({
      code: 'STEP_UP_REQUIRED',
      error: 'Fresh TOTP step-up verification required for sensitive owner actions',
    });
    return;
  }
  next();
}
