import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { GlassPlate } from '../cards/SurfacePlate';
import { ActionButton } from '../buttons/ActionButton';
import { TechnicalLabel } from '../typography/EditorialTypography';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setStatus('subscribed');
    setErrorMsg('');
  };

  return (
    <section aria-labelledby="newsletter-heading">
      <GlassPlate variant="chamfer" highlight className="p-7 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <TechnicalLabel>WEEKLY STUDIO DISPATCH</TechnicalLabel>
            <h2
              id="newsletter-heading"
              className="font-display text-2xl font-extrabold uppercase text-ink sm:text-4xl"
            >
              Get Raw Footage Drops, LUTs & Battle Briefs.
            </h2>
            <p className="text-sm text-inkMuted">
              One tactical newsletter every Friday with giveaway drops, monthly editing
              challenge themes, and breakdown notes. Zero spam.
            </p>
          </div>

          <div className="lg:col-span-6">
            {status === 'subscribed' ? (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl p-4"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-strong)',
                }}
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-heading text-sm font-bold text-ink">
                    Dispatch preview confirmed for {email}
                  </p>
                  <p className="mt-1 text-xs text-inkMuted">
                    Phase 4 local confirmation — automated email sync activates when the backend API connects in Phase 9.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-2">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <div className="relative flex-1">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-inkSubtle"
                      aria-hidden="true"
                    />
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === 'error') setStatus('idle');
                      }}
                      placeholder="creator@the2bhkverse.com"
                      className="w-full rounded-full py-3.5 pl-11 pr-4 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                  <ActionButton type="submit" size="lg" showArrow>
                    Join Dispatch
                  </ActionButton>
                </div>
                {status === 'error' && (
                  <p role="alert" className="pl-3 font-mono text-xs text-rose-400">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </GlassPlate>
    </section>
  );
}
