# THE 2BHK VERSE

**Campaign:** NEW YEAR. NEW SKILL.  
**Tagline:** CREATE. LEARN. MASTER.

A production-oriented 3D creative education platform, Learning Management System, interactive community arena, server-side AI co-pilot ecosystem, and Owner-Only Control Centre built for video editors, motion designers, graphic designers, and digital creators.

## Monorepo Architecture
- `apps/web` — React 18, TypeScript, Vite, Tailwind CSS, React Three Fiber / Three.js, GSAP ScrollTrigger, Framer Motion.
- `apps/api` — Node.js, Express, TypeScript, PostgreSQL (`pg` + in-memory `pg-mem` dev mode), Pino, Multer magic-byte upload guard, AES-256-GCM encryption, RFC-6238 TOTP MFA, CSPRNG giveaway draws, OpenAPI `/api/v1/docs`.
- `packages/shared` — Product identity (`THE 2BHK VERSE`), RBAC role constants (`student`, `instructor`, `owner_admin`), navigation groups, 8 software disciplines.
- `packages/design-tokens` — 4 independently customizable dynamic theme universes (`electric_purple`, `cyber_blue`, `chartreuse`, `orange`), typography presets, motion presets.
- `packages/schemas` — Shared Zod schemas for themes, typography, assignments, 250 MB upload validation, community submissions, giveaways, and authentication.
- `infrastructure/deployment` & `docs/` — Container build, Compose stack, GitHub Actions CI, Render/Cloudflare deployment guides, security, database, API, testing, and recovery playbooks.

## Local Quick Start
1. Copy `.env.example` to `.env`.
2. Install workspace packages: `pnpm install`
3. Start backend API (runs automatic migrations + sample catalog in dev):
   ```bash
   pnpm --filter @2bhk/api dev
   ```
   Optional: Provision sole Owner Administrator via CLI:
   ```bash
   OWNER_EMAIL=owner@the2bhkverse.com OWNER_PASSWORD="StrongPassword#2026" pnpm --filter @2bhk/api bootstrap:owner
   ```
4. Start frontend app (`http://localhost:5173`):
   ```bash
   pnpm dev
   ```

## Full Verification Commands
```bash
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @2bhk/web test:e2e
```
