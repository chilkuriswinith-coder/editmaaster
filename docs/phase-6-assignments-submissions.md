# Phase 6 — Assignments and Submissions Report

## Scope Implemented
- **Validation & Security (`packages/schemas/src/index.ts`):**
  - `validateAssignmentUploadMeta`: Enforces allowlisted extensions (`.mp4`, `.mov`, `.aep`, `.prproj`, `.drp`, `.blend`, `.psd`, `.ai`, `.zip`), non-empty files, and `250 MB` size limits.
  - `PortfolioUrlSchema`: Enforces valid `http://` / `https://` review URLs (rejects `javascript:` or malformed strings).
  - `AssignmentCreationSchema`: Validates instructor brief creation & updates.
- **Student Assignment Flow (`apps/web/src/pages/student/`):**
  - [StudentAssignmentsPage.tsx](file:///d:/github_1/apps/web/src/pages/student/StudentAssignmentsPage.tsx) (`/student/assignments`): Personal assignment tracker scoped to student ID, status filters (`All`, `Pending / Submitted`, `Revision Needed`, `Graded`), deadline metadata, and instructor feedback summaries.
  - [AssignmentSubmitPage.tsx](file:///d:/github_1/apps/web/src/pages/student/AssignmentSubmitPage.tsx) (`/student/assignments/:id/submit`): Detailed brief, raw footage download prep, weighted evaluation rubric, validated file uploader + URL form, and revision resubmission workflow.
- **Instructor Review & Authoring (`apps/web/src/pages/instructor/InstructorAssignmentsPage.tsx`):**
  - Submission Review Queue (`/instructor/assignments`, `/instructor/submissions`): Filter submissions, inspect files/links, enter marks & feedback, publish grades, or request revisions.
  - Assignment Creator & Editor: Create and update assignments with courses, difficulty, due dates, max marks, starter pack metadata, and instructions.
