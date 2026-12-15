import { useParams } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

interface RouteScaffoldPageProps {
  title: string;
  phase: string;
  summary: string;
}

export function RouteScaffoldPage({ title, phase, summary }: RouteScaffoldPageProps) {
  const { slug } = useParams();
  const matchedSoftware = slug
    ? SOFTWARE_TRACKS.find((item) => item.slug === slug)
    : undefined;

  const resolvedTitle = matchedSoftware ? matchedSoftware.name : title;
  const resolvedSummary = matchedSoftware ? matchedSoftware.tagline : summary;

  return (
    <main className="py-14">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TimecodeBadge label={`${phase} // ROUTE SCAFFOLD`} />
          <ActionButton
            to="/"
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Back to Design Foundation
          </ActionButton>
        </div>

        <GlassPlate variant="chamfer" highlight className="p-8 sm:p-12">
          <TechnicalLabel>
            {matchedSoftware
              ? `SOFTWARE TRACK · ${matchedSoftware.discipline}`
              : 'THE 2BHK VERSE · PLANNED MODULE'}
          </TechnicalLabel>
          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase text-ink sm:text-5xl">
            {resolvedTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-inkMuted">{resolvedSummary}</p>

          <HairlineRule className="my-8" label="IMPLEMENTATION STATUS" code={phase} />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2 font-mono text-xs text-inkSubtle">
              <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>
                Route registered cleanly in Phase 1 so navigation contains zero dead links. Full functionality arrives in {phase}.
              </span>
            </p>
            <ActionButton to="/" showArrow>
              Inspect Phase 1 System
            </ActionButton>
          </div>
        </GlassPlate>
      </Container>
    </main>
  );
}
