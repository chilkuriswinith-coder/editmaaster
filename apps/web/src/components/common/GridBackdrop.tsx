export function GridBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Dynamic theme volumetric mesh */}
      <div className="studio-mesh-glow absolute inset-0 opacity-95 transition-opacity duration-500" />
      {/* Precision architectural grid */}
      <div className="studio-grid-bg absolute inset-0 opacity-75" />
      {/* Subtle film grain texture */}
      <div className="studio-grain-layer absolute inset-0 opacity-80 mix-blend-overlay" />

      {/* Subtle star / particle coordinates */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-[420px] w-full opacity-55"
      >
        {[
          [110, 84, 1.4],
          [260, 152, 1.1],
          [420, 56, 1.8],
          [680, 118, 1.2],
          [890, 74, 1.5],
          [1140, 146, 1.3],
          [1310, 68, 1.7],
          [1380, 198, 1.2],
        ].map(([cx, cy, r], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={r}
            fill={idx % 2 === 0 ? 'var(--accent-primary)' : 'var(--text-muted)'}
            opacity={0.45}
          />
        ))}
      </svg>

      {/* Low-poly cinema horizon silhouette (reference-inspired atmospheric base) */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-44 w-full sm:h-56"
      >
        <defs>
          <linearGradient id="horizonRim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--border-subtle)" />
            <stop offset="100%" stopColor="var(--bg-canvas)" />
          </linearGradient>
        </defs>
        <path
          d="M0 175 L150 112 L310 156 L510 88 L715 148 L920 76 L1120 140 L1295 94 L1440 150 L1440 240 L0 240 Z"
          fill="var(--bg-elevated)"
          opacity="0.72"
        />
        <path
          d="M0 198 L195 144 L410 184 L620 128 L850 176 L1060 122 L1265 170 L1440 132 L1440 240 L0 240 Z"
          fill="url(#horizonRim)"
          opacity="0.88"
        />
      </svg>

      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background: 'linear-gradient(to top, var(--bg-canvas) 12%, transparent 100%)',
        }}
      />
    </div>
  );
}
