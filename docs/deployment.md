# THE 2BHK VERSE — Deployment Architecture & Cost Guide

## Target Production Stack
- **Frontend (`apps/web`)**: Cloudflare Pages static SPA hosting (includes `apps/web/public/_redirects` for client-side routing fallback). Set build command `pnpm install && pnpm --filter @2bhk/web build`, output directory `apps/web/dist`, and `VITE_API_BASE_URL` pointing to the API domain.
- **Backend (`apps/api`)**: Render Web Service (`infrastructure/deployment/render.yaml`) or Railway container (`Dockerfile.api`) running full Node.js Express (`dist/server.js`). Do not force Express + Multer + rate limiters onto short-lived stateless functions.
- **Database**: Supabase PostgreSQL (`DATABASE_URL` + `001`–`003` migrations including RLS policies).
- **Object Storage**: Cloudflare R2 or Supabase Storage private buckets (recommended over local ephemeral container disks).
- **Video Streaming**: Mux or Cloudflare Stream signed playback (`VIDEO_PROVIDER=mux|cloudflare_stream`).
- **Server AI**: Azure AI Foundry or any OpenAI-compatible inference endpoint configured solely by the Owner in `/admin/ai`.

## Integration Status & Mocked vs Real Services
| Capability | Current Repository Status | Production Activation Requirement |
| :--- | :--- | :--- |
| React + 3D + Motion + Responsive UI | **Implemented** | Deploy static `dist/` bundle to Cloudflare Pages |
| Express API + RBAC + TOTP MFA + Owner Studio | **Implemented** (`memory://` for zero-setup demo OR live `pg` PostgreSQL) | Provide `DATABASE_URL` & strong `JWT_*` / `APP_ENCRYPTION_KEY` secrets |
| AI Gateway (5 Modules + Quiz Grader) | **Real server proxy implemented** (Honest `503 AI_PROVIDER_UNCONFIGURED` when unconfigured) | Owner adds Azure AI Foundry / OpenAI endpoint & key in `/admin/ai` or `.env` |
| Video Lessons & Assets | **Signed token endpoint & magic-byte upload guard implemented** (`VIDEO_PROVIDER=local` demo stream) | Connect Mux signing keys or R2 bucket credentials in `.env` |
| Transactional Email & MFA SMS/Email | Code generation & recovery hash implemented; external SMTP/Resend not wired | Plug transactional provider API key before production launch |

## Cost & Free-Tier Matrix (Subject to Provider Quotas — Never Unlimited)
- **Free Development / Portfolio Demo Tier ($0/mo within tight limits)**:
  - GitHub + GitHub Actions public repo CI: Free tier limits apply.
  - Cloudflare Pages: Free tier for static assets (`VITE_API_BASE_URL` public).
  - Supabase PostgreSQL Free Plan: Pauses after 7 days of inactivity, 500 MB DB cap, 1 GB storage.
  - Render Free Web Service: Sleeps after 15 minutes idle (slow cold start), ephemeral local filesystem (files uploaded locally vanish on restart unless routed to R2/Supabase Storage).
- **Minimum Viable Production Expectations (Paid Usage Scales With Traffic)**:
  - Always-on Node API host (Render Starter / Railway Hobby): ~\$5–\$10/mo+.
  - Managed Postgres without sleeping + daily PITR (Supabase Pro): starts ~\$25/mo.
  - Video encoding & adaptive HLS bandwidth (Mux / Cloudflare Stream): per-minute encoded + delivered.
  - LLM inference tokens (Azure AI Foundry): metered per million input/output tokens.
  - Object Storage (Cloudflare R2): zero egress fees with metered GB storage beyond free 10 GB.
