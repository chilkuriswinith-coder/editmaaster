import { SOFTWARE_TRACKS } from '@2bhk/shared';

export function HeroFallbackVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden p-8">
      <div
        className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--glow-primary)', opacity: 0.45 }}
      />
      <svg viewBox="0 0 360 280" className="relative z-10 h-full w-full max-w-sm" aria-hidden="true">
        <circle cx="180" cy="140" r="96" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" strokeDasharray="6 6" />
        <ellipse cx="180" cy="140" rx="134" ry="44" fill="none" stroke="var(--accent-secondary)" strokeWidth="1.5" transform="rotate(-18 180 140)" />
        <polygon points="180,62 248,140 180,218 112,140" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />
        <circle cx="180" cy="140" r="22" fill="var(--accent-primary)" opacity="0.85" />
      </svg>
    </div>
  );
}

export function SoftwareConstellationFallback({
  activeSlug,
  onSelect,
}: {
  activeSlug: string;
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
        INTERACTIVE SOFTWARE CONSTELLATION (2D VIEW)
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {SOFTWARE_TRACKS.map((track) => {
          const isActive = track.slug === activeSlug;
          return (
            <button
              key={track.slug}
              type="button"
              onClick={() => onSelect(track.slug)}
              className="rounded-full px-3.5 py-2 font-mono text-xs transition-all"
              style={{
                backgroundColor: isActive ? track.accentHex : 'var(--bg-canvas)',
                color: isActive ? '#050508' : 'var(--text-primary)',
                border: `1px solid ${isActive ? track.accentHex : 'var(--border-subtle)'}`,
              }}
            >
              {track.shortCode} · {track.name.replace('Adobe ', '')}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ScrollPrismFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <svg viewBox="0 0 260 160" className="h-full w-full max-w-[240px]" aria-hidden="true">
        <rect x="35" y="24" width="190" height="112" rx="14" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
        <polygon points="130,36 196,80 130,124 64,80" fill="none" stroke="var(--accent-primary)" strokeWidth="2" />
        <line x1="35" y1="80" x2="225" y2="80" stroke="var(--accent-secondary)" strokeDasharray="4 4" />
      </svg>
    </div>
  );
}
