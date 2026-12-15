import { Plus, Sparkles } from 'lucide-react';
import { MEMBERSHIP_TIERS } from '../../data/catalog';
import { ActionButton } from '../buttons/ActionButton';
import { TechnicalLabel } from '../typography/EditorialTypography';

export function MembershipTiersSection() {
  return (
    <section aria-labelledby="tiers-heading" className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <TechnicalLabel>MEMBERSHIP PASSES</TechnicalLabel>
          <h2
            id="tiers-heading"
            className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl"
          >
            Choose Your Studio Access.
          </h2>
        </div>
        <p className="max-w-md text-sm text-inkMuted">
          Pick your learning speed—from self-paced software tracks to guided portfolio mentorship.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
        {MEMBERSHIP_TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`relative flex flex-col justify-between p-7 transition-all duration-300 ${
              tier.ultimate
                ? 'chamfer-card glass-panel-strong'
                : tier.popular
                  ? 'glass-panel-strong rounded-card'
                  : 'glass-panel rounded-card'
            }`}
            style={{
              border: tier.ultimate
                ? '2px solid var(--accent-primary)'
                : tier.popular
                  ? '1px solid var(--border-strong)'
                  : '1px solid var(--border-subtle)',
              boxShadow: tier.ultimate
                ? '0 0 48px -12px var(--glow-primary)'
                : undefined,
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-ink">
                  {tier.name}
                </span>
                {tier.popular && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 font-mono text-[10px] font-bold uppercase text-accentFg">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    MOST POPULAR
                  </span>
                )}
                {tier.ultimate && (
                  <span
                    className="rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase text-accent"
                    style={{ border: '1px solid var(--border-strong)' }}
                  >
                    CAREER TRACK
                  </span>
                )}
              </div>

              <div className="mt-6 space-y-1">
                <span className="block font-mono text-xs text-inkSubtle line-through">
                  {tier.anchorPrice}
                </span>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span
                    className="font-display text-3xl font-extrabold text-ink xl:text-4xl"
                    style={{ letterSpacing: 'var(--tracking-display)' }}
                  >
                    {tier.price}
                  </span>
                  <span className="font-mono text-xs text-inkSubtle">{tier.gst}</span>
                </div>
              </div>

              <p className="mt-3 text-sm text-inkMuted">{tier.tagline}</p>

              <div className="mt-6">
                <ActionButton
                  to="/explore"
                  variant={tier.popular || tier.ultimate ? 'primary' : 'outline'}
                  shape={tier.ultimate ? 'chamfer' : 'pill'}
                  className="w-full"
                  showArrow
                >
                  Start {tier.name}
                </ActionButton>
              </div>

              <p
                className="mt-7 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                WHAT&apos;S INCLUDED:
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-inkMuted">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Plus className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
