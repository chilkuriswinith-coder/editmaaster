import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  Award,
  Bot,
  Cpu,
  FolderOpen,
  Gift,
  Layers,
  LayoutDashboard,
  Lock,
  Palette,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Type,
  Users,
} from 'lucide-react';
import { BRAND } from '@2bhk/shared';
import { useAuth } from '../app/providers/AuthProvider';
import { useTheme } from '../app/providers/ThemeProvider';
import { Container, TimecodeBadge } from '../components/common/Container';
import { ActionButton } from '../components/buttons/ActionButton';

const ADMIN_NAV_GROUPS = [
  {
    group: 'CONTROL',
    items: [
      { label: 'Overview', href: '/admin', icon: LayoutDashboard },
      { label: 'Analytics', href: '/admin/analytics', icon: Activity },
    ],
  },
  {
    group: 'CREATE',
    items: [
      { label: 'Homepage Builder', href: '/admin/homepage', icon: Layers },
      { label: 'Course Studio', href: '/admin/courses', icon: Sparkles },
      { label: 'Asset Library', href: '/admin/assets', icon: FolderOpen },
    ],
  },
  {
    group: 'CUSTOMIZE',
    items: [
      { label: 'Theme Studio', href: '/admin/themes', icon: Palette },
      { label: 'Appearance & Type', href: '/admin/appearance', icon: Type },
      { label: 'Motion Studio', href: '/admin/motion', icon: Sliders },
    ],
  },
  {
    group: 'MANAGE',
    items: [
      { label: 'Users & Roles', href: '/admin/users', icon: Users },
      { label: 'Giveaways', href: '/admin/giveaways', icon: Gift },
      { label: 'Moderation', href: '/admin/moderation', icon: Award },
    ],
  },
  {
    group: 'INTELLIGENCE & PROTECT',
    items: [
      { label: 'AI Studio', href: '/admin/ai', icon: Bot },
      { label: 'Security Centre', href: '/admin/security', icon: ShieldCheck },
      { label: 'Audit Ledger', href: '/admin/audit', icon: Cpu },
    ],
  },
] as const;

export function AdminControlShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { user, apiToken, stepUpUntilMs, verifyOwnerMfa } = useAuth();
  const { theme } = useTheme();
  const [stepUpCode, setStepUpCode] = useState('');
  const [stepUpMsg, setStepUpMsg] = useState('');

  const stepUpActive = stepUpUntilMs > Date.now();

  const handleStepUp = async (e: FormEvent) => {
    e.preventDefault();
    setStepUpMsg('');
    const res = await verifyOwnerMfa(stepUpCode);
    if (res.ok) {
      setStepUpCode('');
      setStepUpMsg('10-minute Owner step-up vault unlocked.');
    } else {
      setStepUpMsg(res.error);
    }
  };

  return (
    <main className="py-10">
      <Container className="space-y-6">
        <div
          className="glass-panel-strong flex flex-wrap items-center justify-between gap-4 rounded-card p-5"
          style={{ border: '1px solid var(--border-strong)' }}
        >
          <div className="space-y-1">
            <TimecodeBadge label={`${BRAND.name} // OWNER CONTROL ROOM`} pulse />
            <p className="font-mono text-xs text-inkMuted">
              Operator: <strong className="text-ink">{user?.email}</strong> · Active Universe:{' '}
              <span className="text-accent">{theme.name}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] ${
                apiToken
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              <Lock className="h-3 w-3" />
              {apiToken ? 'API SESSION VERIFIED' : 'OFFLINE TOKEN'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] ${
                stepUpActive
                  ? 'bg-accent/20 text-accent'
                  : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              <ShieldAlert className="h-3 w-3" />
              {stepUpActive ? 'STEP-UP UNLOCKED' : 'TOTP STEP-UP REQUIRED TO PUBLISH'}
            </span>
          </div>
        </div>

        {!stepUpActive && apiToken && (
          <form
            onSubmit={handleStepUp}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4"
            style={{ border: '1px solid var(--border-strong)' }}
          >
            <div className="space-y-0.5">
              <p className="font-heading text-sm font-bold text-ink">
                Owner Publish Vault Locked
              </p>
              <p className="text-xs text-inkMuted">
                Enter your 6-digit TOTP authenticator code to authorize publishing, AI key updates, or session revocation.
              </p>
              {stepUpMsg && (
                <p role="status" className="font-mono text-xs text-accent">
                  {stepUpMsg}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="shell-stepup" className="sr-only">
                TOTP step-up code
              </label>
              <input
                id="shell-stepup"
                type="text"
                maxLength={6}
                value={stepUpCode}
                onChange={(e) => setStepUpCode(e.target.value)}
                placeholder="123456"
                className="w-28 rounded-xl bg-canvas px-3 py-2 text-center font-mono text-sm tracking-[0.2em] text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              />
              <ActionButton type="submit" size="sm">
                Unlock Vault
              </ActionButton>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="glass-panel-strong space-y-5 rounded-card p-4 lg:sticky lg:top-24">
              {ADMIN_NAV_GROUPS.map((grp) => (
                <div key={grp.group} className="space-y-1.5">
                  <p className="px-2 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                    {grp.group}
                  </p>
                  <div className="space-y-1">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 font-heading text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-accent text-accentFg'
                              : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-9">{children}</div>
        </div>
      </Container>
    </main>
  );
}
