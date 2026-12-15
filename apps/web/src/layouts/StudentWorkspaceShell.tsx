import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  Bell,
  Bookmark,
  Bot,
  Compass,
  FileCheck2,
  FolderOpen,
  Gift,
  LayoutDashboard,
  PlaySquare,
  TrendingUp,
  User,
} from 'lucide-react';
import { useAuth } from '../app/providers/AuthProvider';
import { useStudentWorkspace } from '../hooks/useStudentWorkspace';
import { Container } from '../components/common/Container';

const STUDENT_NAV = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard },
  { to: '/student/courses', label: 'My Courses', icon: PlaySquare },
  { to: '/student/progress', label: 'Progress', icon: TrendingUp },
  { to: '/student/assignments', label: 'Assignments', icon: FileCheck2 },
  { to: '/student/giveaways', label: 'Giveaways', icon: Gift },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
  { to: '/student/saved', label: 'Saved & Notes', icon: Bookmark },
  { to: '/student/ai', label: 'AI Studio Hub', icon: Bot },
  { to: '/student/notifications', label: 'Alerts', icon: Bell },
  { to: '/student/profile', label: 'Profile', icon: User },
] as const;

export function StudentWorkspaceShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { unreadCount } = useStudentWorkspace();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <main className="py-8">
      <Container className="flex flex-col gap-6 lg:flex-row">
        {/* Reference-Inspired Vertical Icon Rail (Desktop) */}
        <aside
          aria-label="Student workspace quick rail"
          className="relative z-30 hidden shrink-0 lg:flex lg:flex-col lg:items-center lg:gap-2"
        >
          <div className="glass-panel sticky top-24 flex flex-col items-center gap-2 rounded-2xl p-2">
            {STUDENT_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                    active
                      ? 'bg-accent text-accentFg'
                      : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.to === '/student/notifications' && unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
                  )}
                </Link>
              );
            })}

            <div className="relative">
              <button
                type="button"
                onClick={() => setDrawerOpen((o) => !o)}
                aria-expanded={drawerOpen}
                aria-label="Quick resources popout"
                className="mt-2 flex h-11 w-11 items-center justify-center rounded-xl text-accent hover:bg-hoverSurface"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <FolderOpen className="h-5 w-5" />
              </button>

              {/* Pop-out Quick Menu anchored next to Folder button */}
              {drawerOpen && (
                <div
                  className="absolute bottom-0 left-14 z-50 w-52 space-y-1 rounded-2xl p-2 shadow-2xl"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.72)',
                  }}
                >
                  <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                    Quick Vault
                  </p>
                  <Link
                    to="/student/saved"
                    onClick={() => setDrawerOpen(false)}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-hoverSurface"
                  >
                    Bookmarks &amp; Notes
                  </Link>
                  <Link
                    to="/student/ai"
                    onClick={() => setDrawerOpen(false)}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-hoverSurface"
                  >
                    AI Learning Assistant
                  </Link>
                  <Link
                    to="/student/roadmap"
                    onClick={() => setDrawerOpen(false)}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-hoverSurface"
                  >
                    Learning Roadmap
                  </Link>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Student Workspace Column */}
        <div className="min-w-0 flex-1 space-y-6">
          {/* Top Student Nav Strip (Mobile + Desktop context bar) */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
              <span className="font-mono text-xs text-ink">
                {user?.fullName ?? 'Student'} · <span className="text-accent">{user?.skillLevel}</span>
              </span>
            </div>

            <nav aria-label="Student sections" className="flex flex-wrap gap-1.5">
              {STUDENT_NAV.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                      active
                        ? 'bg-accent font-bold text-accentFg'
                        : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {children}
        </div>
      </Container>
    </main>
  );
}
