# THE 2BHK VERSE — Database Architecture

PostgreSQL / Supabase PostgreSQL normalized relational schema managed via sequential SQL migrations (`apps/api/src/migrations/`).

## Migrations
1. `001_initial_schema.sql` — Identity & RBAC (`roles`, `permissions`, `role_permissions`, `users`, `user_roles`, `profiles`), Catalog & LMS (`categories`, `courses`, `course_categories`, `modules`, `lessons`, `lesson_resources`, `enrollments`, `lesson_progress`, `bookmarks`, `notes`, `reviews`), Assignments (`assignments`, `assignment_resources`, `submissions`, `feedback`), Arena & Engagement (`giveaways`, `giveaway_entries`, `giveaway_winners`, `challenges`, `challenge_submissions`, `comments`, `likes`, `notifications`, `certificates`).
2. `002_admin_and_ai_tables.sql` — Dynamic Owner Administration (`site_settings`, `theme_configs`, `theme_versions`, `page_content`, `page_sections`, `asset_library`, `navigation_items`), Server AI Gateway (`ai_provider_configs`, `ai_usage_logs`, `ai_quiz_attempts`), Security & Governance (`admin_sessions`, `audit_logs`, `publishing_history`, `feature_flags`, `content_reports`).
3. `003_rls_policies.sql` — Applied automatically on real PostgreSQL / Supabase connections (`!db.isInMemory`), enforcing single-owner DB index constraint (`users_single_owner_idx`) and Row-Level Security across student-private tables (`enrollments`, `submissions`, `lesson_progress`, `bookmarks`, `notes`, `giveaway_entries`, `notifications`).

## Development vs Production Modes
- **Local Test / Zero-Setup Demo (`DATABASE_URL=memory://...`)**: Powered by `pg-mem` executing migrations `001` & `002` + `seedDatabase()`.
- **Production (`DATABASE_URL=postgresql://...`)**: Standard `pg.Pool` with TLS enabled automatically on `supabase.co` and `NODE_ENV=production`.

## CLI Commands
```bash
pnpm --filter @2bhk/api migrate
pnpm --filter @2bhk/api seed
```
