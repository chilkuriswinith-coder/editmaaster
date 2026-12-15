import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import type { UserRole } from '@2bhk/shared';
import { useAuth } from '../providers/AuthProvider';
import { Container } from '../../components/common/Container';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

function RedirectToLogin({ from }: { from: string }) {
  const navigate = useNavigate();
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    navigate('/login', { state: { from }, replace: true });
  }, [from, navigate]);

  return null;
}

export function RequireAuth({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <RedirectToLogin from={location.pathname} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="py-16">
        <Container className="max-w-xl">
          <GlassPlate variant="chamfer" highlight className="space-y-4 p-8 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" aria-hidden="true" />
            <h1 className="font-display text-2xl font-extrabold uppercase text-ink">
              403 · Role Access Restricted
            </h1>
            <p className="text-sm text-inkMuted">
              Your signed-in role (<strong>{user.role}</strong>) does not have permission to open{' '}
              <code className="font-mono text-accent">{location.pathname}</code>.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <ActionButton to="/student" size="sm">
                Go to Student Dashboard
              </ActionButton>
              <ActionButton to="/" variant="outline" size="sm">
                Return Home
              </ActionButton>
            </div>
          </GlassPlate>
        </Container>
      </main>
    );
  }

  return <>{children}</>;
}
