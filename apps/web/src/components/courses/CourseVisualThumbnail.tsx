import type { CourseItem } from '../../data/catalog';

interface CourseVisualThumbnailProps {
  pattern: CourseItem['coverPattern'];
  accentHex: string;
  softwareCode: string;
  duration: string;
  className?: string;
}

export function CourseVisualThumbnail({
  pattern,
  accentHex,
  softwareCode,
  duration,
  className = '',
}: CourseVisualThumbnailProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl ${className}`}
      style={{
        backgroundColor: 'var(--bg-canvas)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full opacity-25 blur-2xl"
        style={{ backgroundColor: accentHex }}
        aria-hidden="true"
      />

      <svg viewBox="0 0 400 210" className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={`grid-${pattern}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="210" fill={`url(#grid-${pattern})`} />

        {pattern === 'keyframes' && (
          <>
            <path
              d="M28 160 C 110 160, 145 45, 225 52 C 295 58, 315 142, 372 44"
              fill="none"
              stroke={accentHex}
              strokeWidth="3"
            />
            <polygon points="145,84 157,96 145,108 133,96" fill={accentHex} />
            <polygon points="225,40 237,52 225,64 213,52" fill="#38BDF8" />
          </>
        )}

        {pattern === 'timeline' && (
          <>
            <rect x="30" y="64" width="140" height="24" rx="5" fill={accentHex} opacity="0.82" />
            <rect x="180" y="64" width="185" height="24" rx="5" fill="#38BDF8" opacity="0.48" />
            <rect x="65" y="100" width="220" height="22" rx="5" fill={accentHex} opacity="0.45" />
            <rect x="30" y="134" width="320" height="18" rx="4" fill="rgba(255,255,255,0.12)" />
            <line x1="210" y1="36" x2="210" y2="178" stroke="#F8FAFC" strokeWidth="1.5" />
          </>
        )}

        {pattern === 'nodes' && (
          <>
            <path d="M56 105 H135 L175 62 H245 M135 105 L175 148 H245 L292 105 H350" fill="none" stroke={accentHex} strokeWidth="2" />
            {[
              [40, 88],
              [172, 45],
              [172, 131],
              [268, 88],
            ].map(([x, y], i) => (
              <rect
                key={i}
                x={x}
                y={y}
                width="54"
                height="34"
                rx="6"
                fill="var(--bg-surface)"
                stroke={i === 1 ? accentHex : 'rgba(255,255,255,0.35)'}
                strokeWidth="1.8"
              />
            ))}
          </>
        )}

        {pattern === 'mesh' && (
          <>
            <polygon points="200,32 308,95 200,178 92,95" fill="none" stroke={accentHex} strokeWidth="2" />
            <ellipse cx="200" cy="105" rx="124" ry="38" fill="none" stroke="#38BDF8" strokeWidth="1.4" transform="rotate(-14 200 105)" />
            <circle cx="200" cy="105" r="24" fill={accentHex} opacity="0.28" />
          </>
        )}

        {pattern === 'waveform' && (
          <>
            {Array.from({ length: 30 }).map((_, idx) => {
              const h = 20 + ((idx * 37) % 108);
              return (
                <rect
                  key={idx}
                  x={32 + idx * 11.2}
                  y={105 - h / 2}
                  width="6"
                  height={h}
                  rx="3"
                  fill={idx % 4 === 0 ? accentHex : 'rgba(255,255,255,0.28)'}
                />
              );
            })}
          </>
        )}

        {pattern === 'grid' && (
          <>
            <rect x="44" y="40" width="144" height="130" rx="12" fill="none" stroke={accentHex} strokeWidth="2" />
            <circle cx="268" cy="105" r="56" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="5 5" />
            <rect x="130" y="72" width="140" height="66" rx="10" fill={accentHex} opacity="0.22" />
          </>
        )}
      </svg>

      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
        <span
          className="rounded-md px-2 py-1 font-bold"
          style={{ backgroundColor: accentHex, color: '#050508' }}
        >
          {softwareCode}
        </span>
        <span
          className="rounded-md px-2 py-1 text-ink"
          style={{
            backgroundColor: 'rgba(5,5,8,0.82)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {duration}
        </span>
      </div>
    </div>
  );
}
