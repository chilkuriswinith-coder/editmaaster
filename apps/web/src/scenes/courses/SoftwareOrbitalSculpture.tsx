import { lazy, useMemo, useState } from 'react';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../app/providers/ThemeProvider';
import { buildThreeMaterialPreset } from '../assetPipeline';
import { Lazy3DStage } from '../Lazy3DStage';
import { SoftwareConstellationFallback } from '../FallbackVisuals';

const LazyOrbitalCanvas = lazy(() => import('./SoftwareOrbitalCanvas'));

export function SoftwareOrbitalSculpture() {
  const { theme } = useTheme();
  const [activeSlug, setActiveSlug] = useState<string>(SOFTWARE_TRACKS[0].slug);

  const materialTokens = useMemo(() => buildThreeMaterialPreset(theme), [theme]);
  const activeTrack =
    SOFTWARE_TRACKS.find((t) => t.slug === activeSlug) ?? SOFTWARE_TRACKS[0];

  return (
    <div className="space-y-4">
      <Lazy3DStage
        title="Interactive 3D Software Orbital Constellation"
        heightClass="h-[290px] sm:h-[340px]"
        fallback={
          <SoftwareConstellationFallback
            activeSlug={activeSlug}
            onSelect={setActiveSlug}
          />
        }
      >
        {({ inView, capability }) => (
          <LazyOrbitalCanvas
            materialTokens={materialTokens}
            capability={capability}
            inView={inView}
            activeSlug={activeSlug}
            onSelect={setActiveSlug}
          />
        )}
      </Lazy3DStage>

      {/* Synchronized Tool Inspector Bar */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-card p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: activeTrack.accentHex }}
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              ORBITAL NODE // {activeTrack.discipline}
            </span>
          </div>
          <p className="font-heading text-base font-bold text-ink">
            {activeTrack.name} — <span className="font-normal text-inkMuted">{activeTrack.tagline}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SOFTWARE_TRACKS.map((track) => {
            const active = track.slug === activeSlug;
            return (
              <button
                key={track.slug}
                type="button"
                onClick={() => setActiveSlug(track.slug)}
                aria-pressed={active}
                className="rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors"
                style={{
                  backgroundColor: active ? track.accentHex : 'var(--bg-canvas)',
                  color: active ? '#050508' : 'var(--text-muted)',
                  border: `1px solid ${active ? track.accentHex : 'var(--border-subtle)'}`,
                }}
              >
                {track.shortCode}
              </button>
            );
          })}

          <Link
            to={`/software/${activeTrack.slug}`}
            className="ml-1 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 font-mono text-[10px] font-bold uppercase text-accentFg transition-opacity hover:opacity-90"
          >
            <span>Open</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
