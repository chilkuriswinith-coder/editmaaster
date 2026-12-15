import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Film, Pause, Play } from 'lucide-react';
import { TiltPlate } from './MotionPrimitives';
import { useTheme } from '../app/providers/ThemeProvider';

export interface ShowcaseReelItem {
  id: string;
  code: string;
  title: string;
  software: string;
  duration: string;
  pattern: 'waveform' | 'keyframe' | 'nodes' | 'wireframe';
  href: string;
}

const SHOWCASE_REELS: readonly ShowcaseReelItem[] = [
  {
    id: 'reel-1',
    code: 'REEL 01 // 60FPS',
    title: 'Kinetic Typography & Speed-Graph Breakdown',
    software: 'After Effects',
    duration: '00:42:18',
    pattern: 'keyframe',
    href: '/software/adobe-after-effects',
  },
  {
    id: 'reel-2',
    code: 'REEL 02 // 10-BIT LOG',
    title: 'Halation, Split-Tone & Node Color Architecture',
    software: 'DaVinci Resolve',
    duration: '01:12:04',
    pattern: 'nodes',
    href: '/software/davinci-resolve',
  },
  {
    id: 'reel-3',
    code: 'REEL 03 // CYCLES PBR',
    title: 'Chrome Geometry & Volumetric Rim Lighting',
    software: 'Blender 3D',
    duration: '00:58:11',
    pattern: 'wireframe',
    href: '/software/blender',
  },
  {
    id: 'reel-4',
    code: 'REEL 04 // SOUND + CUT',
    title: 'Rhythmic J-Cuts, Risers & Retention Pacing',
    software: 'Premiere Pro',
    duration: '00:34:22',
    pattern: 'waveform',
    href: '/software/adobe-premiere-pro',
  },
] as const;

function ReelVisualCanvas({ pattern }: { pattern: ShowcaseReelItem['pattern'] }) {
  if (pattern === 'keyframe') {
    return (
      <svg viewBox="0 0 280 140" className="h-full w-full" aria-hidden="true">
        <path
          d="M 18 112 C 80 112, 95 24, 155 28 C 210 32, 220 96, 264 26"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.5"
        />
        <circle cx="88" cy="68" r="5" fill="var(--accent-secondary)" />
        <rect x="148" y="21" width="12" height="12" transform="rotate(45 154 27)" fill="var(--accent-primary)" />
        <line x1="18" y1="70" x2="264" y2="70" stroke="var(--border-subtle)" strokeDasharray="4 4" />
      </svg>
    );
  }
  if (pattern === 'nodes') {
    return (
      <svg viewBox="0 0 280 140" className="h-full w-full" aria-hidden="true">
        <path d="M40 70 H110 L140 42 H200 M110 70 L140 98 H200 L240 70" fill="none" stroke="var(--accent-secondary)" strokeWidth="1.8" />
        {[
          [32, 56],
          [132, 28],
          [132, 84],
          [202, 56],
        ].map(([x, y], idx) => (
          <rect
            key={idx}
            x={x}
            y={y}
            width="44"
            height="28"
            rx="6"
            fill="var(--bg-canvas)"
            stroke={idx === 1 ? 'var(--accent-primary)' : 'var(--border-strong)'}
            strokeWidth="1.5"
          />
        ))}
      </svg>
    );
  }
  if (pattern === 'wireframe') {
    return (
      <svg viewBox="0 0 280 140" className="h-full w-full" aria-hidden="true">
        <ellipse cx="140" cy="70" rx="74" ry="26" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" />
        <ellipse cx="140" cy="70" rx="26" ry="54" fill="none" stroke="var(--accent-secondary)" strokeWidth="1.5" />
        <circle cx="140" cy="70" r="44" fill="none" stroke="var(--border-strong)" strokeDasharray="3 4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 140" className="h-full w-full" aria-hidden="true">
      {Array.from({ length: 24 }).map((_, idx) => {
        const height = 18 + ((idx * 29) % 74);
        return (
          <rect
            key={idx}
            x={18 + idx * 10.5}
            y={70 - height / 2}
            width="6"
            height={height}
            rx="3"
            fill={idx % 3 === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)'}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
}

/**
 * Inspired by the reference video's 4-card live reel strip, rebuilt as an editorial
 * interactive showcase with tilt physics, timeline controls, and theme-reactive vector motion.
 */
export function HorizontalReelStrip() {
  const { prefersReducedMotion } = useTheme();
  const [paused, setPaused] = useState(false);

  return (
    <section aria-labelledby="reel-strip-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Film className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2
            id="reel-strip-heading"
            className="font-mono text-[11px] uppercase tracking-[0.22em] text-inkMuted"
          >
            STUDIO MOTION REELS // INTERACTIVE TIMELINE PREVIEW
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-inkMuted transition-colors hover:bg-hoverSurface hover:text-ink"
          style={{ border: '1px solid var(--border-subtle)' }}
        >
          {paused || prefersReducedMotion ? (
            <>
              <Play className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Play Timeline Drift</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Pause Drift</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SHOWCASE_REELS.map((reel, idx) => (
          <TiltPlate key={reel.id} className="rounded-card">
            <Link
              to={reel.href}
              className="glass-panel group flex h-full flex-col justify-between overflow-hidden rounded-card p-4 transition-all duration-300 hover:border-accent"
              style={{
                transform:
                  !paused && !prefersReducedMotion && idx % 2 === 1
                    ? 'translateY(6px)'
                    : undefined,
              }}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-inkSubtle">
                <span>{reel.code}</span>
                <span className="text-accent">{reel.duration}</span>
              </div>

              <div
                className="my-3 overflow-hidden rounded-xl p-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  height: '132px',
                }}
              >
                <ReelVisualCanvas pattern={reel.pattern} />
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                    {reel.software}
                  </span>
                  <h3 className="mt-1 font-heading text-sm font-bold leading-snug text-ink group-hover:text-accent">
                    {reel.title}
                  </h3>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-inkSubtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </TiltPlate>
        ))}
      </div>
    </section>
  );
}
