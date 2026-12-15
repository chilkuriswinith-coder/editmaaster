import { useState, type FormEvent } from 'react';
import { BarChart3, BookOpen, CheckCircle2, ClipboardCheck, Star, Users } from 'lucide-react';
import { COURSES } from '../../data/catalog';
import { getLmsCurriculum } from '../../data/lmsCatalog';
import { useAuth } from '../../app/providers/AuthProvider';
import { useAssignmentsStore } from '../../hooks/useAssignmentsStore';
import { InstructorWorkspaceShell } from '../../layouts/InstructorWorkspaceShell';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';

export function InstructorDashboardPage() {
  const { assignments, submissions } = useAssignmentsStore();
  const pendingCount = submissions.filter(
    (s) => s.status === 'submitted' || s.status === 'in_review'
  ).length;
  const assignedCourses = COURSES.slice(0, 3);

  return (
    <InstructorWorkspaceShell>
      <div className="space-y-8">
        <GlassPlate variant="chamfer" highlight className="p-6 sm:p-8">
          <TechnicalLabel>INSTRUCTOR OPERATIONS</TechnicalLabel>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl">
            Instructor Overview.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-inkMuted">
            Monitor cohort progression, manage assigned modules, review practical submissions, and publish rubric grades.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Assigned Courses', val: assignedCourses.length, icon: BookOpen },
              { label: 'Active Learners', val: '9,550', icon: Users },
              { label: 'Pending Reviews', val: pendingCount, icon: ClipboardCheck },
              { label: 'Published Briefs', val: assignments.length, icon: Star },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-xl bg-canvas p-4">
                  <div className="flex items-center justify-between font-mono text-[10px] text-inkSubtle">
                    <span>{stat.label}</span>
                    <Icon className="h-3.5 w-3.5 text-accent" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-extrabold text-ink">{stat.val}</p>
                </div>
              );
            })}
          </div>
        </GlassPlate>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <GlassPlate className="space-y-4 p-6">
            <h2 className="font-heading text-xl font-bold text-ink">
              Pending Submission Queue
            </h2>
            <p className="text-sm text-inkMuted">
              {pendingCount} student deliverable(s) waiting for mentor evaluation and rubric marks.
            </p>
            <ActionButton to="/instructor/assignments" showArrow>
              Open Submission Review Desk
            </ActionButton>
          </GlassPlate>

          <GlassPlate className="space-y-4 p-6">
            <h2 className="font-heading text-xl font-bold text-ink">
              Assigned Curriculum Management
            </h2>
            <p className="text-sm text-inkMuted">
              Inspect modules, lesson sequences, and starter resources across your cohorts.
            </p>
            <ActionButton to="/instructor/courses" variant="outline" showArrow>
              Manage Courses &amp; Lessons
            </ActionButton>
          </GlassPlate>
        </div>
      </div>
    </InstructorWorkspaceShell>
  );
}

export function InstructorCoursesPage() {
  const assignedCourses = COURSES.slice(0, 3);

  return (
    <InstructorWorkspaceShell>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
          Assigned Courses &amp; Lessons.
        </h1>

        <div className="space-y-5">
          {assignedCourses.map((course) => {
            const curriculum = getLmsCurriculum(course.slug);
            return (
              <GlassPlate key={course.slug} className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-accent">
                      {course.softwareName} · {course.level}
                    </span>
                    <h2 className="font-heading text-xl font-bold text-ink">{course.title}</h2>
                  </div>
                  <div className="flex gap-2">
                    <ActionButton to={`/learn/${course.slug}`} size="sm" variant="outline">
                      Preview Theatre
                    </ActionButton>
                    <ActionButton to="/instructor/assignments" size="sm">
                      Manage Briefs
                    </ActionButton>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {curriculum?.modules.map((m) => (
                    <div key={m.id} className="rounded-xl bg-canvas p-4">
                      <p className="font-heading text-sm font-bold text-ink">{m.title}</p>
                      <p className="mt-1 font-mono text-[11px] text-inkSubtle">
                        {m.lessons.length} Lessons configured
                      </p>
                    </div>
                  ))}
                </div>
              </GlassPlate>
            );
          })}
        </div>
      </div>
    </InstructorWorkspaceShell>
  );
}

export function InstructorAnalyticsPage() {
  const metrics = [
    { course: 'After Effects Motion & Kinetic Masterclass', completion: 78, avgScore: 91 },
    { course: 'Premiere Pro: Commercial Pacing & Story Craft', completion: 84, avgScore: 89 },
    { course: 'DaVinci Resolve: ACES Color Grading & Lookdev', completion: 72, avgScore: 94 },
  ];

  return (
    <InstructorWorkspaceShell>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
          Course Analytics.
        </h1>

        <div className="space-y-4">
          {metrics.map((row) => (
            <GlassPlate key={row.course} className="space-y-3 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-bold text-ink">{row.course}</h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                  <BarChart3 className="h-4 w-4" />
                  Avg Assignment Score: {row.avgScore}/100
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${row.completion}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-inkMuted">{row.completion}% Retention</span>
              </div>
            </GlassPlate>
          ))}
        </div>
      </div>
    </InstructorWorkspaceShell>
  );
}

export function InstructorProfilePage() {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [headline, setHeadline] = useState(user?.headline ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, headline, bio });
    setSaved(true);
  };

  return (
    <InstructorWorkspaceShell>
      <GlassPlate variant="chamfer" className="max-w-2xl space-y-5 p-6 sm:p-8">
        <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
          Instructor Profile.
        </h1>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="inst-name" className="mb-1 block font-mono text-xs text-inkMuted">
              Mentor Name
            </label>
            <input
              id="inst-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
          </div>
          <div>
            <label htmlFor="inst-role" className="mb-1 block font-mono text-xs text-inkMuted">
              Studio Role / Title
            </label>
            <input
              id="inst-role"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
          </div>
          <div>
            <label htmlFor="inst-bio" className="mb-1 block font-mono text-xs text-inkMuted">
              Bio
            </label>
            <textarea
              id="inst-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
          </div>
          {saved && (
            <p role="status" className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
              <CheckCircle2 className="h-4 w-4" />
              Instructor profile updated cleanly.
            </p>
          )}
          <ActionButton type="submit">Save Instructor Profile</ActionButton>
        </form>
      </GlassPlate>
    </InstructorWorkspaceShell>
  );
}
