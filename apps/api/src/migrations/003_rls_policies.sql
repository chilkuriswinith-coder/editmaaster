-- ============================================================================
-- THE 2BHK VERSE — 003 ROW-LEVEL SECURITY & SINGLE-OWNER CONSTRAINTS
-- Applied automatically on production PostgreSQL / Supabase PostgreSQL
-- ============================================================================


CREATE UNIQUE INDEX IF NOT EXISTS idx_single_owner_account
  ON users (is_owner)
  WHERE is_owner = true;

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_provider_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS student_own_enrollments ON enrollments;
CREATE POLICY student_own_enrollments ON enrollments
  USING (user_id::text = current_setting('app.current_user_id', true));

DROP POLICY IF EXISTS student_own_progress ON lesson_progress;
CREATE POLICY student_own_progress ON lesson_progress
  USING (user_id::text = current_setting('app.current_user_id', true));

DROP POLICY IF EXISTS student_own_bookmarks ON bookmarks;
CREATE POLICY student_own_bookmarks ON bookmarks
  USING (user_id::text = current_setting('app.current_user_id', true));

DROP POLICY IF EXISTS student_own_notes ON notes;
CREATE POLICY student_own_notes ON notes
  USING (user_id::text = current_setting('app.current_user_id', true));

DROP POLICY IF EXISTS student_or_instructor_submissions ON submissions;
CREATE POLICY student_or_instructor_submissions ON submissions
  USING (
    student_id::text = current_setting('app.current_user_id', true)
    OR EXISTS (
      SELECT 1 FROM assignments a
      JOIN courses c ON c.id = a.course_id
      WHERE a.id = submissions.assignment_id
        AND c.instructor_id::text = current_setting('app.current_user_id', true)
    )
  );

DROP POLICY IF EXISTS student_own_giveaway_entries ON giveaway_entries;
CREATE POLICY student_own_giveaway_entries ON giveaway_entries
  USING (user_id::text = current_setting('app.current_user_id', true));

DROP POLICY IF EXISTS student_own_notifications ON notifications;
CREATE POLICY student_own_notifications ON notifications
  USING (user_id::text = current_setting('app.current_user_id', true));

DROP POLICY IF EXISTS owner_only_site_settings ON site_settings;
CREATE POLICY owner_only_site_settings ON site_settings
  USING (current_setting('app.is_owner', true) = 'true');

DROP POLICY IF EXISTS owner_only_ai_configs ON ai_provider_configs;
CREATE POLICY owner_only_ai_configs ON ai_provider_configs
  USING (current_setting('app.is_owner', true) = 'true');

DROP POLICY IF EXISTS owner_only_audit_read ON audit_logs;
CREATE POLICY owner_only_audit_read ON audit_logs
  FOR SELECT
  USING (current_setting('app.is_owner', true) = 'true');
