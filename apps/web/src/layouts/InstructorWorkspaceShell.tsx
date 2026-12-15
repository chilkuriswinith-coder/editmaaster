import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../app/providers/AuthProvider';
import { Container } from '../components/common/Container';

const INSTRUCTOR_NAV = [
  { to: '/instructor', label: 'Overview', icon: LayoutDashboard },
  { to: '/instructor/courses', label: 'Assigned Courses & Lessons', icon: BookOpen },
  { to: '/instructor/assignments', label: 'Assignments & Grading', icon: ClipboardCheck },
  { to: '/instructor/analytics', label: 'Course Analytics', icon: BarChart3 },
  { to: '/instructor/profile', label: 'Instructor Profile', icon: UserCheck },
] as const;

export function InstructorWorkspaceShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <main className="py-8">
      <Container className="space-y-6">
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 sm:px-6">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              INSTRUCTOR PORTAL
            </span>
            <p className="font-heading text-sm font-bold text-ink">
              {user?.fullName ?? 'Studio Instructor'}
            </p>
          </div>

          <nav aria-label="Instructor workspace sections" className="flex flex-wrap gap-1.5">
            {INSTRUCTOR_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? 'bg-accent font-bold text-accentFg'
                      : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {children}
      </Container>
    </main>
  );
}
