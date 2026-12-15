import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useTheme } from '../../app/providers/ThemeProvider';

export function PromoAnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const { promoBanner } = useTheme();

  if (dismissed || !promoBanner.enabled) return null;

  return (
    <div
      role="region"
      aria-label="Cohort announcement"
      className="relative z-40 px-4 py-2 text-center font-mono text-[11px] uppercase tracking-[0.14em]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-3 pr-8">
        <Sparkles className="hidden h-3.5 w-3.5 shrink-0 text-accent sm:inline" aria-hidden="true" />
        <p className="text-inkMuted">{promoBanner.text}</p>
        <Link
          to={promoBanner.ctaHref}
          className="rounded-full bg-accent px-3 py-0.5 text-[10px] font-bold text-accentFg transition-opacity hover:opacity-90"
        >
          {promoBanner.ctaLabel}
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement bar"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-inkSubtle hover:text-ink"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
