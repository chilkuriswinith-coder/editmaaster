import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import type { SoftwareTrackMeta } from '@2bhk/shared';
import type { ThemeDefinition } from '@2bhk/design-tokens';

interface GlassPlateProps {
  children: ReactNode;
  variant?: 'rounded' | 'chamfer' | 'hairline';
  highlight?: boolean;
  className?: string;
}

export function GlassPlate({
  children,
  variant = 'rounded',
  highlight = false,
  className = '',
}: GlassPlateProps) {
  const shapeClass =
    variant === 'chamfer'
      ? 'chamfer-card'
      : variant === 'hairline'
        ? 'rounded-none'
        : 'rounded-card';

  return (
    <div
      className={`relative overflow-hidden transition-colors duration-300 ${
        highlight ? 'glass-panel-strong' : 'glass-panel'
      } ${shapeClass} ${className}`}
    >
      {children}
    </div>
  );
}

interface SoftwareTrackTileProps {
  track: SoftwareTrackMeta;
  index: number;
  featured?: boolean;
}

export function SoftwareTrackTile({
  track,
  index,
  featured = false,
}: SoftwareTrackTileProps) {
  const serial = String(index + 1).padStart(2, '0');
  return (
    <Link
      to={`/software/${track.slug}`}
      className={`group relative flex flex-col justify-between overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1 ${
        featured ? 'chamfer-card md:col-span-6' : 'rounded-card md:col-span-4'
      } glass-panel`}
      style={{
        minHeight: featured ? '220px' : '200px',
      }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
        style={{ backgroundColor: track.accentHex }}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-xl font-mono text-sm font-bold tracking-wider"
            style={{
              backgroundColor: `${track.accentHex}1F`,
              color: track.accentHex,
              border: `1px solid ${track.accentHex}55`,
            }}
          >
            {track.shortCode}
          </span>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-inkSubtle">
              TRACK {serial} // {track.discipline}
            </span>
            <h3
              className="font-heading text-lg font-bold text-ink"
              style={{ letterSpacing: 'var(--tracking-heading)' }}
            >
              {track.name}
            </h3>
          </div>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-inkSubtle transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
          aria-hidden="true"
        />
      </div>

      <p className="mt-6 text-sm text-inkMuted">{track.tagline}</p>
    </Link>
  );
}

interface ThemeSwatchCardProps {
  definition: ThemeDefinition;
  active: boolean;
  onSelect: () => void;
}

export function ThemeSwatchCard({
  definition,
  active,
  onSelect,
}: ThemeSwatchCardProps) {
  const { palette, material3d } = definition;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className="group relative flex w-full flex-col justify-between overflow-hidden rounded-card p-5 text-left transition-all duration-300"
      style={{
        backgroundColor: palette.surface,
        border: active
          ? `2px solid ${palette.primary}`
          : `1px solid ${palette.borderSubtle}`,
        boxShadow: active ? `0 0 36px -10px ${palette.glowPrimary}` : 'none',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span
            className="font-mono text-[10px] uppercase tracking-[0.22em]"
            style={{ color: palette.primary }}
          >
            {definition.code}
          </span>
          <h3
            className="mt-1 font-heading text-lg font-bold"
            style={{ color: palette.textPrimary }}
          >
            {definition.name}
          </h3>
        </div>
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105"
          style={{
            backgroundColor: active ? palette.primary : 'transparent',
            border: `1px solid ${palette.borderStrong}`,
            color: active ? palette.primaryForeground : palette.textMuted,
          }}
        >
          {active ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: palette.primary }}
            />
          )}
        </span>
      </div>

      <p
        className="mt-3 text-xs leading-relaxed"
        style={{ color: palette.textSecondary }}
      >
        {definition.mood}
      </p>

      <div className="mt-5 flex items-center gap-2">
        {[palette.canvas, palette.surface, palette.primary, palette.secondary].map(
          (hex, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span
                className="h-4 w-4 rounded-full border border-white/20"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            </div>
          )
        )}
        <span
          className="ml-auto font-mono text-[10px]"
          style={{ color: palette.textMuted }}
        >
          M:{material3d.metalness} R:{material3d.roughness}
        </span>
      </div>
    </button>
  );
}
