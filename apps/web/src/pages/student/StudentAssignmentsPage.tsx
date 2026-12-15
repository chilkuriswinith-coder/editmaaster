import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, FileCode2, ShieldCheck, Upload } from 'lucide-react';
import { useAssignmentsStore } from '../../hooks/useAssignmentsStore';
import type { SubmissionStatus } from '../../data/assignmentsData';
import { HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';
import { SubmissionStatusBadge } from '../../components/assignments/StatusBadge';
import { StudentWorkspaceShell } from '../../layouts/StudentWorkspaceShell';

type FilterTab = 'all' | 'pending' | 'revision_requested' | 'graded';

export function StudentAssignmentsPage() {
  const { assignments, submissions, currentStudentId } = useAssignmentsStore();
  const [filter, setFilter] = useState<FilterTab>('all');

  // Student sees strictly their own submissions
  const mySubmissions = useMemo(
    () => submissions.filter((s) => s.studentId === currentStudentId),
    [submissions, currentStudentId]
  );

  const enriched = useMemo(() => {
    return assignments.map((assignment) => {
      const sub = mySubmissions.find((s) => s.assignmentId === assignment.id) ?? null;
      const effectiveStatus: SubmissionStatus | 'not_started' = sub ? sub.status : 'not_started';
      return { assignment, sub, effectiveStatus };
    });
  }, [assignments, mySubmissions]);

  const filtered = useMemo(() => {
    if (filter === 'all') return enriched;
    if (filter === 'pending') {
      return enriched.filter(
        (item) => item.effectiveStatus === 'not_started' || item.effectiveStatus === 'submitted'
      );
    }
    return enriched.filter((item) => item.effectiveStatus === filter);
  }, [enriched, filter]);

  return (
    <StudentWorkspaceShell>
      <div className="space-y-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <TimecodeBadge label="STUDENT WORKSPACE // MY ASSIGNMENTS" />
            <TechnicalLabel>PRACTICAL PROJECTS & RUBRIC GRADES</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.75rem,6.2vw,3.1rem)] font-extrabold uppercase leading-tight text-ink">
              My Assignments.
            </h1>
            <p className="max-w-2xl text-sm text-inkMuted">
              Download raw footage, upload verified project deliverables, track mentor evaluations, and respond to revision feedback.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ActionButton to="/assignments" variant="outline" size="sm">
              Public Briefs
            </ActionButton>
            <ActionButton to="/instructor/assignments" variant="glass" size="sm">
              Instructor Review Queue →
            </ActionButton>
          </div>
        </div>

        <div
          className="flex items-center gap-2.5 rounded-xl px-4 py-3 font-mono text-[11px] text-inkMuted"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>
            Privacy Isolation Active: Only submissions belonging to your student ID are accessible here (enforced by server RLS in Phase 9).
          </span>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', 'All Briefs'],
              ['pending', 'Pending / Submitted'],
              ['revision_requested', 'Revision Needed'],
              ['graded', 'Graded'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`rounded-full px-4 py-2 font-mono text-xs transition-colors ${
                filter === key
                  ? 'bg-accent font-bold text-accentFg'
                  : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
              }`}
              style={{ border: '1px solid var(--border-subtle)' }}
            >
              {label}
            </button>
          ))}
        </div>

        <HairlineRule label={`SHOWING ${filtered.length} ASSIGNMENT(S)`} code="PERSONAL QUEUE" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filtered.map(({ assignment, sub, effectiveStatus }) => (
            <GlassPlate
              key={assignment.id}
              variant={effectiveStatus === 'revision_requested' ? 'chamfer' : 'rounded'}
              highlight={effectiveStatus === 'revision_requested'}
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                    {assignment.software} · {assignment.level}
                  </span>
                  <SubmissionStatusBadge status={effectiveStatus} />
                </div>

                <h2 className="mt-3 font-heading text-xl font-bold text-ink">
                  {assignment.title}
                </h2>
                <p className="mt-1 font-mono text-[11px] text-inkSubtle">
                  Course: {assignment.courseTitle}
                </p>
                <p className="mt-3 text-sm text-inkMuted line-clamp-2">
                  {assignment.instructions}
                </p>

                {sub?.instructorFeedback && (
                  <div
                    className="mt-4 rounded-xl p-3.5 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span className="font-mono text-[10px] uppercase text-accent">
                      INSTRUCTOR FEEDBACK {sub.score !== null ? `· ${sub.score}/${assignment.maxScore}` : ''}
                    </span>
                    <p className="mt-1 text-inkMuted">{sub.instructorFeedback}</p>
                  </div>
                )}
              </div>

              <div
                className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center gap-4 font-mono text-[11px] text-inkSubtle">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Due {new Date(assignment.dueAtIso).toLocaleDateString()}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileCode2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {assignment.resources.length} Raw Asset(s)
                  </span>
                </div>

                <ActionButton
                  to={`/student/assignments/${assignment.id}/submit`}
                  size="sm"
                  variant={effectiveStatus === 'graded' ? 'glass' : 'primary'}
                  icon={
                    effectiveStatus === 'graded' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {effectiveStatus === 'not_started'
                    ? 'Submit Work'
                    : effectiveStatus === 'revision_requested'
                      ? 'Submit Revision'
                      : 'View Submission'}
                </ActionButton>
              </div>
            </GlassPlate>
          ))}
        </div>
      </div>
    </StudentWorkspaceShell>
  );
}
