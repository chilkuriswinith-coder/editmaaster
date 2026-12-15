import { Link } from 'react-router-dom';
import { BRAND, PUBLIC_NAV_GROUPS } from '@2bhk/shared';
import { Container, HairlineRule } from '../common/Container';
import { useTheme } from '../../app/providers/ThemeProvider';

export function SiteFooter() {
  const { theme } = useTheme();

  return (
    <footer className="mt-24 pb-12 pt-10">
      <Container>
        <HairlineRule label="END OF REEL" code={BRAND.tagline} />

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent"
              style={{ border: '1px solid var(--border-subtle)' }}>
              <span>ACTIVE THEME: {theme.name}</span>
            </div>
            <p
              className="mt-4 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold uppercase leading-[0.9] text-ink"
              style={{ letterSpacing: 'var(--tracking-display)' }}
            >
              {BRAND.name}
            </p>
            <p className="mt-2 font-editorial text-2xl italic text-inkMuted">
              {BRAND.campaignTitle}
            </p>
            <p className="mt-4 max-w-md text-sm text-inkSubtle">
              {BRAND.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-7">
            {PUBLIC_NAV_GROUPS.map((group) => (
              <div key={group.id}>
                <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                  {group.label}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        className="text-sm text-inkMuted transition-colors hover:text-ink"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div
          className="mt-12 flex flex-col items-start justify-between gap-4 pt-6 text-xs text-inkSubtle sm:flex-row sm:items-center"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <span className="font-mono">
            © 2026 {BRAND.name} · {BRAND.tagline}
          </span>
          <span className="font-mono">
            PHASE 1 DESIGN FOUNDATION · NO DEAD ROUTES
          </span>
        </div>
      </Container>
    </footer>
  );
}
