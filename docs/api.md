# THE 2BHK VERSE — REST API Documentation

Base Prefix: `/api/v1`  
OpenAPI 3.1 JSON Spec: `GET /api/v1/docs`  
Health Check: `GET /health`

## Authentication (`auth.routes.ts`)
- `POST /auth/register` — Registers a student account (`role = student` locked server-side). Returns access JWT + HTTP-only SameSite=Strict refresh cookie.
- `POST /auth/login` — Authenticates email/password via `scrypt`, issues access JWT (`mfaVerified=false` when Owner MFA is enabled).
- `POST /auth/mfa/verify` — Verifies 6-digit RFC-6238 TOTP code, upgrades access JWT, opens a 10-minute `step_up_verified_until` window.
- `POST /auth/mfa/setup` — Owner-only TOTP secret generation + encrypted storage.
- `POST /auth/verify-email`, `POST /auth/forgot-password`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`.

## Public Bootstrap, Catalog & LMS (`catalog.routes.ts`)
- `GET /site/bootstrap` — Returns active published theme tokens, public typography/motion settings, navigation items, and homepage sections (zero secrets exposed).
- `GET /categories`, `GET /courses`, `GET /courses/:slug`.
- `POST /courses/:id/enroll` — Authenticated student course enrollment.
- `GET /lessons/:id/playback-token` — Verifies free preview or active enrollment before issuing HMAC-signed short-lived playback token (raw `private://` asset keys never exposed publicly).
- `PUT /lessons/:id/progress`, `POST /lessons/:id/complete`, `POST /lessons/:id/bookmarks`, `POST /lessons/:id/notes`.

## Practical Assignments (`assignments.routes.ts`)
- `GET /assignments`, `POST /assignments` (Instructor/Owner).
- `POST /assignments/:id/submissions` — Supports HTTPS portfolio link or multipart file up to 250 MB checked by `inspectUploadMagicBytes` (blocks MZ/PE, ELF, Mach-O, HTML/script headers).
- `GET /assignments/:id/submissions`, `PATCH /submissions/:id/review` (Instructor/Owner grading).

## Giveaways, Challenges & Community (`arena.routes.ts`)
- `GET /giveaways`, `GET /giveaways/me`, `POST /giveaways/:idOrSlug/enter` (unique ticket enforcement -> `409 DUPLICATE_ENTRY`).
- `GET /challenges`, `POST /challenges/:idOrSlug/submit`, `POST /submissions/:id/like`, `POST /submissions/:id/vote`.
- `GET /comments`, `POST /comments`, `POST /reports`, `GET /community/creators`, `GET /community/creators/:username`, `GET /notifications`, `GET /certificates`, `GET /certificates/verify/:code`.

## Server-Side AI Gateway (`ai.routes.ts`)
- `GET /ai/status` — Reports provider configuration status (`configured: boolean`) without leaking credentials.
- `POST /ai/tutor`, `POST /ai/assignment-help`, `POST /ai/quiz/generate`, `POST /ai/quiz/submit`, `GET /ai/quiz/history`, `POST /ai/roadmap`, `POST /ai/feedback-draft` (Instructor/Owner).
- Returns `503 AI_PROVIDER_UNCONFIGURED` when no credentials are configured rather than simulating fake AI responses.

## Owner-Only Control Centre (`admin.routes.ts` & Owner AI routes)
All `/admin/*` endpoints require BOTH verified JWT `isOwner = true` AND DB `owner_admin` verification + MFA when enabled. Sensitive publishing & destructive endpoints additionally enforce `requireOwnerStepUp`.
- `GET /admin/overview`, `GET /admin/users`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/status`.
- `GET /admin/sessions`, `POST /admin/sessions/:id/revoke`, `GET /admin/audit-logs`.
- `GET /admin/courses`, `POST /admin/courses`, `GET /admin/moderation/reports`, `PATCH /admin/moderation/reports/:id`.
- `POST /admin/giveaways`, `POST /admin/giveaways/:id/draw-winners` (CSPRNG `crypto.randomInt` draw with SHA-256 commitment).
- `GET /admin/themes`, `PUT /admin/themes/:slug/draft`, `POST /admin/themes/:slug/publish`, `POST /admin/themes/:slug/activate`, `POST /admin/themes/:slug/rollback/:versionId`.
- `GET /admin/settings/brand`, `PUT /admin/settings/brand`, `GET /admin/pages/:pageKey`, `PUT /admin/pages/:pageKey/draft`, `POST /admin/pages/:pageKey/publish`, `POST /admin/pages/:pageKey/rollback/:historyId`.
- `GET /admin/assets`, `POST /admin/assets`, `DELETE /admin/assets/:id`, `GET /admin/ai/config`, `PUT /admin/ai/config`, `GET /admin/ai/usage`.
