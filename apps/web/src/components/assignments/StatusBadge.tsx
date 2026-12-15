import type { SubmissionStatus } from '../../data/assignmentsData';

const STATUS_META: Record<
  SubmissionStatus | 'not_started',
  { label: string; color: string; bg: string }
> = {
  not_started: {
    label: 'Pending Submission',
    color: 'var(--text-muted)',
    bg: 'var(--bg-canvas)',
  },
  submitted: {
    label: 'Submitted',
    color: 'var(--accent-secondary)',
    bg: 'rgba(56, 189, 248, 0.12)',
  },
  in_review: {
    label: 'In Review',
    color: 'var(--accent-primary)',
    bg: 'rgba(168, 85, 247, 0.14)',
  },
  revision_requested: {
    label: 'Revision Requested',
    color: '#FB923C',
    bg: 'rgba(251, 146, 60, 0.14)',
  },
  graded: {
    label: 'Graded',
    color: '#4ADE80',
    bg: 'rgba(74, 222, 128, 0.14)',
  },
};

export function SubmissionStatusBadge({
  status,
}: {
  status: SubmissionStatus | 'not_started';
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.color}55`,
      }}
    >
      {meta.label}
    </span>
  );
}
