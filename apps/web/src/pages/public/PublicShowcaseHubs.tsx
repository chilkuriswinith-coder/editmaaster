import { CheckCircle2, Upload } from 'lucide-react';
import { SAMPLE_DATA_NOTICE } from '../../data/catalog';
import { useAssignmentsStore } from '../../hooks/useAssignmentsStore';
import { Container, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

export function AssignmentsPublicPage() {
  const { assignments } = useAssignmentsStore();

  return (
    <main className="py-12">
      <Container className="space-y-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TimecodeBadge label="PRACTICAL LAB // ASSIGNMENTS" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
                {SAMPLE_DATA_NOTICE}
              </span>
            </div>
            <TechnicalLabel>REAL FOOTAGE &amp; EVALUATION RUBRICS</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.75rem,6.2vw,3.1rem)] font-extrabold uppercase leading-tight text-ink">
              Production Assignments.
            </h1>
            <p className="max-w-2xl text-base text-inkMuted">
              Download studio-grade raw footage, follow commercial creative briefs, and submit edits for instructor scoring and revision notes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ActionButton to="/student/assignments" size="sm" showArrow>
              My Assignment Queue
            </ActionButton>
            <ActionButton to="/instructor/assignments" variant="outline" size="sm">
              Instructor Review Desk
            </ActionButton>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {assignments.map((assign, idx) => (
            <GlassPlate
              key={assign.id}
              variant={idx % 2 === 1 ? 'chamfer' : 'rounded'}
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-accent">{assign.software}</span>
                  <span className="text-inkSubtle">
                    Due {new Date(assign.dueAtIso).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="mt-3 font-heading text-xl font-bold text-ink">{assign.title}</h2>
                <p className="mt-2 text-sm text-inkMuted">{assign.instructions}</p>

                <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-inkSubtle">
                  EVALUATION CRITERIA ({assign.resources.length} RAW PACKS · MAX {assign.maxScore} PTS)
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-inkMuted">
                  {assign.criteria.map((c) => (
                    <li key={c.id} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {c.label} ({c.weightPercent}%)
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <ActionButton
                  to={`/student/assignments/${assign.id}/submit`}
                  variant="outline"
                  size="sm"
                  className="w-full"
                  icon={<Upload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
                >
                  Open Brief &amp; Submit Work
                </ActionButton>
              </div>
            </GlassPlate>
          ))}
        </div>
      </Container>
    </main>
  );
}
