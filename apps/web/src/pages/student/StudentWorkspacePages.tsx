import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Award,
  Bookmark,
  CheckCircle2,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { useStudentWorkspace } from '../../hooks/useStudentWorkspace';
import { useAssignmentsStore } from '../../hooks/useAssignmentsStore';
import { formatTimecode } from '../../hooks/useLmsProgress';
import { StudentWorkspaceShell } from '../../layouts/StudentWorkspaceShell';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { CourseVisualThumbnail } from '../../components/courses/CourseVisualThumbnail';
import { AiAssistantWidget } from '../../components/ai/AiAssistantWidget';
import { HairlineRule } from '../../components/common/Container';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const { enrolledProgress, unreadCount, prefs } = useStudentWorkspace();
  const { submissions, currentStudentId } = useAssignmentsStore();

  const mySubs = submissions.filter((s) => s.studentId === currentStudentId);
  const revisionCount = mySubs.filter((s) => s.status === 'revision_requested').length;
  const leadCourse = enrolledProgress[0];

  return (
    <StudentWorkspaceShell>
      <div className="space-y-8">
        {user && !user.emailVerified && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-xs text-amber-200"
          >
            <span className="inline-flex items-center gap-2 font-mono">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Email not yet verified ({user.email}). Complete verification to unlock giveaways &amp; certificates.
            </span>
            <ActionButton to="/verify-email" size="sm">
              Verify Now
            </ActionButton>
          </div>
        )}

        {/* Hero Overview */}
        <GlassPlate variant="chamfer" highlight className="p-6 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <TechnicalLabel>STUDENT LEARNING HUB // WELCOME BACK</TechnicalLabel>
              <h1 className="break-words font-display text-[clamp(1.45rem,4.5vw,2.8rem)] font-extrabold uppercase leading-tight text-ink">
                {user?.fullName ?? 'Creator'}&apos;s Studio.
              </h1>
              <p className="max-w-2xl text-sm text-inkMuted">
                Resume your active timeline lessons, clear assignment revisions, and track progress toward verified completion certificates.
              </p>
              {leadCourse && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <ActionButton
                    to={`/learn/${leadCourse.course.slug}`}
                    showArrow
                    icon={<Play className="h-4 w-4" />}
                  >
                    Resume {leadCourse.course.softwareName}
                  </ActionButton>
                  <ActionButton to="/student/assignments" variant="outline">
                    My Assignments ({revisionCount} Revision)
                  </ActionButton>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono lg:col-span-4">
              <div className="rounded-xl bg-canvas p-4">
                <span className="block text-[10px] text-inkSubtle">ENROLLED</span>
                <span className="mt-1 block font-display text-2xl font-extrabold text-ink">
                  {enrolledProgress.length}
                </span>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <span className="block text-[10px] text-inkSubtle">ALERTS</span>
                <span className="mt-1 block font-display text-2xl font-extrabold text-accent">
                  {unreadCount}
                </span>
              </div>
            </div>
          </div>
        </GlassPlate>

        {/* Active Courses Strip */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-ink">Active Courses</h2>
            <ActionButton to="/student/courses" variant="outline" size="sm" showArrow>
              Manage All
            </ActionButton>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {enrolledProgress.slice(0, 3).map((item) => (
              <GlassPlate key={item.course.slug} className="flex flex-col justify-between p-5">
                <div>
                  <CourseVisualThumbnail
                    pattern={item.course.coverPattern}
                    accentHex={item.course.accentHex}
                    softwareCode={item.course.softwareName.slice(0, 2).toUpperCase()}
                    duration={item.course.duration}
                    className="h-32"
                  />
                  <h3 className="mt-3 font-heading text-base font-bold text-ink">
                    {item.course.title}
                  </h3>
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between font-mono text-[10px] text-inkSubtle">
                      <span>{item.percent}% complete</span>
                      <span>
                        {item.completedCount}/{item.totalLessons}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <ActionButton to={`/learn/${item.course.slug}`} size="sm" className="w-full">
                    {item.percent > 0 ? 'Continue Learning' : 'Start Now'}
                  </ActionButton>
                </div>
              </GlassPlate>
            ))}
          </div>
        </section>

        {/* Notifications Preview */}
        <GlassPlate className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ink">Recent Alerts</h2>
            <Link to="/student/notifications" className="font-mono text-xs text-accent hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-2.5">
            {prefs.notifications.slice(0, 2).map((n) => (
              <Link
                key={n.id}
                to={n.href}
                className="flex items-start justify-between gap-3 rounded-xl bg-canvas p-3.5 text-sm hover:bg-hoverSurface"
              >
                <div>
                  <span className="font-mono text-[10px] text-accent">{n.category}</span>
                  <p className="font-medium text-ink">{n.title}</p>
                </div>
                <span className="font-mono text-[10px] text-inkSubtle">{n.timeLabel}</span>
              </Link>
            ))}
          </div>
        </GlassPlate>
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentMyCoursesPage() {
  const { enrolledProgress, toggleArchiveCourse } = useStudentWorkspace();
  const [tab, setTab] = useState<'active' | 'archived'>('active');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrolledProgress.filter((item) => {
      if (tab === 'active' && item.archived) return false;
      if (tab === 'archived' && !item.archived) return false;
      if (!q) return true;
      const chapterHit = item.curriculum.modules.some(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.lessons.some((l) => l.title.toLowerCase().includes(q))
      );
      return (
        item.course.title.toLowerCase().includes(q) ||
        item.course.softwareName.toLowerCase().includes(q) ||
        chapterHit
      );
    });
  }, [enrolledProgress, search, tab]);

  return (
    <StudentWorkspaceShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
            Active Courses.
          </h1>
          <div className="flex gap-2">
            {(['active', 'archived'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-pressed={tab === t}
                className={`rounded-full px-4 py-1.5 font-mono text-xs uppercase ${
                  tab === t ? 'bg-accent font-bold text-accentFg' : 'bg-surface text-inkMuted'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Reference-matched Search Bar (`00:48`) */}
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-4 h-4 w-4 text-accent"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for a chapter, course or package..."
            aria-label="Search enrolled courses and chapters"
            className="w-full rounded-full py-3 pl-11 pr-4 text-sm text-ink focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>

        {filtered.length === 0 ? (
          <GlassPlate className="p-8 text-center text-sm text-inkMuted">
            No {tab} courses match your search.
          </GlassPlate>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <GlassPlate key={item.course.slug} className="flex flex-col justify-between p-5">
                <div>
                  <CourseVisualThumbnail
                    pattern={item.course.coverPattern}
                    accentHex={item.course.accentHex}
                    softwareCode={item.course.softwareName.slice(0, 2).toUpperCase()}
                    duration={item.course.duration}
                    className="h-36"
                  />
                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-mono text-[10px] text-accent">
                      1 ongoing live class(s)
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleArchiveCourse(item.course.slug)}
                      aria-label={item.archived ? 'Restore course' : 'Archive course'}
                      className="text-inkSubtle hover:text-ink"
                    >
                      {item.archived ? (
                        <RotateCcw className="h-4 w-4" />
                      ) : (
                        <Archive className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-bold text-ink">
                    {item.course.title}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-inkSubtle">
                    Valid till Lifetime · {item.percent}% complete
                  </p>
                </div>

                <div className="mt-4">
                  <ActionButton to={`/learn/${item.course.slug}`} size="sm" className="w-full" showArrow>
                    {item.percent > 0 ? 'Resume' : 'Start Now'}
                  </ActionButton>
                </div>
              </GlassPlate>
            ))}
          </div>
        )}
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentProgressPage() {
  const { enrolledProgress } = useStudentWorkspace();

  return (
    <StudentWorkspaceShell>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
          Learning Progress.
        </h1>
        <div className="space-y-4">
          {enrolledProgress.map((item) => (
            <GlassPlate key={item.course.slug} className="space-y-3 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-accent">
                    {item.course.softwareName} · {item.course.level}
                  </span>
                  <h2 className="font-heading text-lg font-bold text-ink">{item.course.title}</h2>
                </div>
                <span className="font-display text-2xl font-extrabold text-accent">
                  {item.percent}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
              <p className="font-mono text-xs text-inkSubtle">
                {item.completedCount} of {item.totalLessons} lessons completed
              </p>
            </GlassPlate>
          ))}
        </div>
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentSavedAndNotesPage() {
  const { allBookmarks, allNotes } = useStudentWorkspace();

  return (
    <StudentWorkspaceShell>
      <div className="space-y-8">
        <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
          Bookmarks &amp; Study Notes.
        </h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GlassPlate className="space-y-4 p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-ink">
              <Bookmark className="h-4 w-4 text-accent" />
              Saved Timestamp Bookmarks ({allBookmarks.length})
            </h2>
            {allBookmarks.length === 0 ? (
              <p className="text-sm text-inkMuted">
                Save bookmarks inside any course lesson in the LMS Theatre to jump straight back here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {allBookmarks.map((bm) => (
                  <Link
                    key={bm.id}
                    to={`/learn/${bm.courseSlug}`}
                    className="flex items-center justify-between rounded-xl bg-canvas p-3.5 text-sm hover:bg-hoverSurface"
                  >
                    <div>
                      <p className="font-medium text-ink">{bm.label}</p>
                      <span className="font-mono text-[10px] text-inkSubtle">{bm.courseTitle}</span>
                    </div>
                    <span className="rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-accentFg">
                      {formatTimecode(bm.timestampSec)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </GlassPlate>

          <GlassPlate className="space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold text-ink">
              Personal Lesson Notes ({allNotes.length})
            </h2>
            {allNotes.length === 0 ? (
              <p className="text-sm text-inkMuted">
                Your timestamped lesson notes will appear here across all enrolled courses.
              </p>
            ) : (
              <div className="space-y-2.5">
                {allNotes.map((note) => (
                  <Link
                    key={note.id}
                    to={`/learn/${note.courseSlug}`}
                    className="block rounded-xl bg-canvas p-3.5 hover:bg-hoverSurface"
                  >
                    <div className="flex justify-between font-mono text-[10px] text-accent">
                      <span>{note.courseTitle}</span>
                      <span>@{formatTimecode(note.timestampSec)}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink">{note.content}</p>
                  </Link>
                ))}
              </div>
            )}
          </GlassPlate>
        </div>
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentCertificatesPage() {
  const { user } = useAuth();
  const { enrolledProgress } = useStudentWorkspace();

  return (
    <StudentWorkspaceShell>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
          My Certificates.
        </h1>
        <p className="text-sm text-inkMuted">
          Verifiable completion credentials are issued automatically once 100% of lessons inside an enrolled course are completed.
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {enrolledProgress.map((item) => {
            const unlocked = item.percent >= 100;
            return (
              <GlassPlate
                key={item.course.slug}
                variant="chamfer"
                highlight={unlocked}
                className="space-y-4 p-6"
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`h-8 w-8 ${unlocked ? 'text-accent' : 'text-inkSubtle'}`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10px] uppercase text-accent">
                    {unlocked ? 'VERIFIED CREDENTIAL' : `${item.percent}% COMPLETED`}
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold text-ink">{item.course.title}</h2>
                {unlocked ? (
                  <div className="space-y-1 font-mono text-xs text-inkMuted">
                    <p>Awarded to: {user?.fullName}</p>
                    <p className="text-accent">
                      Code: 2BHK-CERT-{item.course.slug.slice(0, 6).toUpperCase()}
                    </p>
                  </div>
                ) : (
                  <ActionButton to={`/learn/${item.course.slug}`} size="sm" variant="outline">
                    Complete Remaining Lessons
                  </ActionButton>
                )}
              </GlassPlate>
            );
          })}
        </div>
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentAiRoadmapHubPage() {
  return (
    <StudentWorkspaceShell>
      <div className="space-y-6">
        <div>
          <TechnicalLabel>PHASE 12 // SERVER AI GATEWAY</TechnicalLabel>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
            AI Learning Hub &amp; Roadmap.
          </h1>
        </div>
        <AiAssistantWidget />
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentNotificationsPage() {
  const { prefs, markNotificationRead, markAllNotificationsRead } = useStudentWorkspace();

  return (
    <StudentWorkspaceShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
            Notifications.
          </h1>
          <ActionButton size="sm" variant="outline" onClick={markAllNotificationsRead}>
            Mark All Read
          </ActionButton>
        </div>

        <div className="space-y-3">
          {prefs.notifications.map((n) => (
            <GlassPlate
              key={n.id}
              highlight={!n.read}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <span className="font-mono text-[10px] text-accent">
                  {n.category} · {n.timeLabel}
                </span>
                <h2 className="font-heading text-base font-bold text-ink">{n.title}</h2>
                <p className="text-sm text-inkMuted">{n.body}</p>
              </div>
              <div className="flex items-center gap-2">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="rounded-full bg-canvas px-3 py-1 font-mono text-[10px] text-accent"
                  >
                    Mark Read
                  </button>
                )}
                <ActionButton to={n.href} size="sm" variant="outline">
                  Open
                </ActionButton>
              </div>
            </GlassPlate>
          ))}
        </div>
      </div>
    </StudentWorkspaceShell>
  );
}

export function StudentProfilePage() {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [headline, setHeadline] = useState(user?.headline ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    user?.skillLevel ?? 'Intermediate'
  );
  const [portfolioPublic, setPortfolioPublic] = useState(user?.portfolioPublic ?? true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, headline, bio, skillLevel, portfolioPublic });
    setSaved(true);
  };

  return (
    <StudentWorkspaceShell>
      <GlassPlate variant="chamfer" className="max-w-2xl space-y-6 p-6 sm:p-8">
        <div>
          <TechnicalLabel>STUDENT PROFILE &amp; PRIVACY</TechnicalLabel>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
            My Profile.
          </h1>
        </div>

        <HairlineRule label={`@${user?.username ?? 'creator'}`} code={user?.role ?? 'student'} />

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1 block font-mono text-xs text-inkMuted">
                Display Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              />
            </div>

            <div>
              <label htmlFor="prof-skill" className="mb-1 block font-mono text-xs text-inkMuted">
                Skill Level
              </label>
              <select
                id="prof-skill"
                value={skillLevel}
                onChange={(e) =>
                  setSkillLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                }
                className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prof-headline" className="mb-1 block font-mono text-xs text-inkMuted">
              Creative Headline
            </label>
            <input
              id="prof-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
          </div>

          <div>
            <label htmlFor="prof-bio" className="mb-1 block font-mono text-xs text-inkMuted">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
          </div>

          <label className="flex items-center gap-3 text-xs text-ink">
            <input
              type="checkbox"
              checked={portfolioPublic}
              onChange={(e) => setPortfolioPublic(e.target.checked)}
              className="accent-[var(--accent-primary)]"
            />
            <span>Make my creator showcase portfolio visible in Community Directory</span>
          </label>

          {saved && (
            <p role="status" className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
              <CheckCircle2 className="h-4 w-4" />
              Profile updated cleanly.
            </p>
          )}

          <div>
            <ActionButton type="submit" showArrow>
              Save Profile Settings
            </ActionButton>
          </div>
        </form>
      </GlassPlate>
    </StudentWorkspaceShell>
  );
}
