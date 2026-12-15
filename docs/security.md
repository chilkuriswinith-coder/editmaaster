# THE 2BHK VERSE — Security & Owner Isolation Architecture

## 1. Sole Owner Perimeter
- **Zero hardcoded credentials or backdoors**: No default admin password exists in frontend code, migrations, or seed files.
- **Explicit Provisioning**: The single Owner account is created exclusively via the server-side `bootstrapOwnerAccount` CLI (`pnpm --filter @2bhk/api bootstrap:owner`) or `OWNER_BOOTSTRAP_EMAIL` + `OWNER_BOOTSTRAP_TOKEN` environment variables.
- **Public Registration Lock**: `POST /api/v1/auth/register` unconditionally binds new accounts to `student` role. Frontend storage tampering (`role: "owner_admin"`) is stripped by `AuthProvider` unless paired with an active, backend-verified bearer JWT (`GET /api/v1/auth/me`).
- **TOTP Multi-Factor Authentication & Step-Up Vault**: Owner accounts with `mfa_enabled = true` receive a limited pre-MFA JWT that receives `403 MFA_REQUIRED` on `/api/v1/admin/*` until `POST /api/v1/auth/mfa/verify` succeeds. Theme publishing, page publishing, AI key updates, user suspension, and CSPRNG winner draws additionally require a fresh 10-minute TOTP step-up window (`requireOwnerStepUp`).

## 2. Encryption & Secrets Hygiene
- Passwords hashed with Node `crypto.scrypt` + per-user random salt and timing-safe comparison (`crypto.timingSafeEqual`).
- TOTP secrets and server AI provider API keys encrypted at rest with `AES-256-GCM` (`APP_ENCRYPTION_KEY`) and redacted from Pino structured logs.
- AI keys are never returned from `GET /api/v1/admin/ai/config` (`hasApiKey: boolean` only).

## 3. Input Validation, XSS & File Upload Defense
- **Schema & Script Guard**: All theme drafts, typography settings, and Homepage Builder layouts are Zod-validated (`@2bhk/schemas`) and inspected by `findUnsafeMarkup()` rejecting `<script>`, `javascript:`, `onerror=`, `<iframe>`, etc. (`400 UNSAFE_CONTENT_REJECTED`).
- **Magic-Byte File Inspection**: `inspectUploadMagicBytes()` and `inspectStudioAssetUpload()` verify binary headers to reject disguised PE (`MZ`), ELF (`7F454C46`), Mach-O, SVG, and HTML/script uploads, enforcing the 250 MB upload cap.
- **AI Prompt Injection & Access Guard**: `sanitizeUserPrompt()` filters override patterns (`PROMPT_INJECTION_BLOCKED`), enforces per-user daily token caps (`ai_usage_logs`), and verifies enrollment for course-scoped prompts.
- **Rate Limiting & HTTP Security**: `helmet` headers, explicit `CORS_ORIGIN` allowlist, Express rate limiters (`generalLimiter`, `authLimiter`, `aiLimiter`), and immutable `audit_logs`.
