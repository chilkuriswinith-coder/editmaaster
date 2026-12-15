# THE 2BHK VERSE — Backup & Recovery Playbook

## 1. PostgreSQL Backups
- Enable Point-in-Time Recovery (PITR) on Supabase Pro before accepting paying enrollments.
- Scheduled daily automated snapshot export via CI / cron using `pg_dump --format=custom --no-owner` stored into encrypted off-region Cloudflare R2 archive storage.

## 2. Zero-Downtime Appearance & Content Rollback
- **Themes**: Every publish in Owner Theme Studio writes an immutable JSON snapshot into `theme_versions`. Recover a broken palette or 3D setting immediately via `/admin/themes` -> Version History -> **Rollback**.
- **Homepage / CMS**: Every publish in Homepage Builder writes a full layout snapshot into `publishing_history`. Recover immediately via `/admin/homepage` -> **Rollback**.

## 3. Secret Rotation & Compromised Session Response
1. Open `/admin/security` and click **Revoke** on unrecognized sessions (immediately blocks JWTs in `requireAuth`).
2. Rotate `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` to invalidate all active tokens platform-wide.
3. Rotate AI keys directly inside `/admin/ai` (re-encrypted under `APP_ENCRYPTION_KEY`) and inspect `/admin/audit` for unauthorized change provenance.
