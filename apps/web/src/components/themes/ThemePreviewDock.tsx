import { Palette, RotateCcw, ShieldAlert } from 'lucide-react';
import { useTheme } from '../../app/providers/ThemeProvider';
import { ThemeSwatchCard } from '../cards/SurfacePlate';
import { ActionButton } from '../buttons/ActionButton';

export function ThemePreviewDock() {
  const { themeId, themes, setThemeId, resetTypography } = useTheme();

  return (
    <section
      aria-labelledby="theme-system-heading"
      className="glass-panel rounded-card p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end"
        style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Four Official Dynamic Theme Atmospheres</span>
          </div>
          <h2
            id="theme-system-heading"
            className="mt-2 font-display text-2xl font-extrabold uppercase text-ink sm:text-3xl"
          >
            Live Theme Token Engine
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-inkMuted">
            Switch between all four curated high-contrast themes. Notice how surface depth, glow lighting, button radii, card curvature, and 3D rim parameters adapt together.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-inkMuted"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            <ShieldAlert className="h-3 w-3 text-accent" aria-hidden="true" />
            Phase 1 Preview · Locked to Owner Studio in Phase 10–11
          </span>
          <ActionButton
            variant="outline"
            size="sm"
            onClick={resetTypography}
            icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Reset Type Scale
          </ActionButton>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {themes.map((def) => (
          <ThemeSwatchCard
            key={def.id}
            definition={def}
            active={def.id === themeId}
            onSelect={() => setThemeId(def.id)}
          />
        ))}
      </div>
    </section>
  );
}
