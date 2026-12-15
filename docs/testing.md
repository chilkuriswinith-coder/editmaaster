# THE 2BHK VERSE — Testing & Quality Assurance Guide

## Automated Test Suites

| Workspace | Runner | Coverage Focus | Command |
| :--- | :--- | :--- | :--- |
| `@2bhk/shared` | `node --test` | Brand constants, software tracks, role keys | `pnpm --filter @2bhk/shared test` |
| `@2bhk/schemas` | `node --test` | Zod schemas, 250 MB file & URL validation | `pnpm --filter @2bhk/schemas test` |
| `@2bhk/design-tokens` | Vitest | 4 themes, CSS variable map generation | `pnpm --filter @2bhk/design-tokens test` |
| `@2bhk/api` | Vitest + Supertest | Auth, RBAC, Owner TOTP MFA, playback tokens, magic-byte upload rejection, giveaway CSPRNG draws, theme publish/rollback, XSS block, AI guard | `pnpm --filter @2bhk/api test` |
| `@2bhk/web` (Unit/Component) | Vitest + React Testing Library | Navigation, 3D fallbacks, LMS theatre player, assignments, arena, auth guards, Owner Studio & AI honest 503 state | `pnpm --filter @2bhk/web test` |
| `@2bhk/web` (Full-Stack E2E) | Playwright + Chrome | Public responsiveness (`1440x900` & `390x844`), zero console errors, Student isolation, AI `503` guard, live Owner Theme Studio & Homepage XSS block | `pnpm --filter @2bhk/web test:e2e` |

## Running All Workspace Checks
```bash
pnpm typecheck
pnpm test
pnpm build
```
