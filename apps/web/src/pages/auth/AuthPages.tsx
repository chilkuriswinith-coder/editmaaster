import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  MailCheck,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { BRAND, ROLES } from '@2bhk/shared';
import {
  LoginSchema,
  PasswordRecoverySchema,
  RegisterSchema,
} from '@2bhk/schemas';
import { useAuth } from '../../app/providers/AuthProvider';
import { Container, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

export function LoginPage() {
  const {
    user,
    isAuthenticated,
    mfaPending,
    loginWithApi,
    verifyOwnerMfa,
    loginPreview,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    if (user.role === ROLES.OWNER_ADMIN) {
      navigate(
        redirectPath && redirectPath.startsWith('/admin') ? redirectPath : '/admin',
        { replace: true }
      );
      return;
    }
    if (user.role === ROLES.INSTRUCTOR) {
      navigate(
        redirectPath && redirectPath.startsWith('/instructor') ? redirectPath : '/instructor',
        { replace: true }
      );
      return;
    }
    navigate(
      redirectPath && redirectPath !== '/login' && !redirectPath.startsWith('/instructor') && !redirectPath.startsWith('/admin')
        ? redirectPath
        : '/student',
      { replace: true }
    );
  }, [isAuthenticated, user, redirectPath, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = LoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid credentials');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await loginWithApi(parsed.data.email, parsed.data.password);
      if (res.status === 'api_unreachable') {
        if (parsed.data.email.toLowerCase().includes('owner')) {
          setError('Owner login requires the live backend API and TOTP MFA.');
          return;
        }
        loginPreview({ email: parsed.data.email, role: ROLES.STUDENT });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyTotp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await verifyOwnerMfa(totpCode);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
    }
  };

  const handlePreviewSignIn = (role: 'student' | 'instructor') => {
    loginPreview({
      email:
        role === 'instructor'
          ? 'sana.kapoor@the2bhkverse.com'
          : 'arjun.deshmukh@the2bhkverse.com',
      role,
    });
  };

  return (
    <main className="py-14">
      <Container className="max-w-lg space-y-6">
        <TimecodeBadge label={`${BRAND.name} // AUTH GATE`} />

        <GlassPlate variant="chamfer" highlight className="space-y-6 p-7 sm:p-9">
          <div>
            <TechnicalLabel>CREATOR &amp; MENTOR SIGN IN</TechnicalLabel>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase text-ink">
              Welcome Back.
            </h1>
            <p className="mt-1 text-sm text-inkMuted">
              Access your active courses, assignments, certificates, and workspace.
            </p>
          </div>

          {mfaPending ? (
            <form onSubmit={handleVerifyTotp} className="space-y-4">
              <div className="rounded-xl bg-accent/10 p-4 font-mono text-xs text-accent">
                OWNER TOTP MFA GATE // Enter your 6-digit authenticator code to unlock Owner Control Centre.
              </div>
              <div>
                <label htmlFor="owner-totp" className="mb-1.5 block font-mono text-xs text-inkMuted">
                  6-Digit Authenticator Code
                </label>
                <input
                  id="owner-totp"
                  type="text"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-strong)',
                  }}
                />
              </div>
              {error && (
                <div role="alert" className="flex items-center gap-2 font-mono text-xs text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <ActionButton
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full"
                icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
                showArrow
              >
                {submitting ? 'Verifying TOTP...' : 'Verify Owner MFA'}
              </ActionButton>
            </form>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block font-mono text-xs text-inkMuted">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-xl px-4 py-3 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                  <label htmlFor="login-password" className="text-inkMuted">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-accent hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full rounded-xl px-4 py-3 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              {error && (
                <div role="alert" className="flex items-center gap-2 font-mono text-xs text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <ActionButton
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full"
                icon={<Lock className="h-4 w-4" aria-hidden="true" />}
                showArrow
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
              </ActionButton>
            </form>
          )}

          {/* Local Preview Role Launchers (Zero Admin/Owner Backdoor!) */}
          <div
            className="space-y-3 pt-5"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
              PREVIEW WORKSPACES (OWNER ACCESS REQUIRES LIVE API + TOTP MFA)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <ActionButton
                variant="outline"
                size="sm"
                onClick={() => handlePreviewSignIn('student')}
              >
                Preview as Student
              </ActionButton>
              <ActionButton
                variant="glass"
                size="sm"
                onClick={() => handlePreviewSignIn('instructor')}
              >
                Preview as Instructor
              </ActionButton>
            </div>
          </div>

          <p className="text-center text-xs text-inkMuted">
            New to {BRAND.name}?{' '}
            <Link to="/register" className="font-bold text-accent hover:underline">
              Create Student Account
            </Link>
          </p>
        </GlassPlate>
      </Container>
    </main>
  );
}

export function RegisterPage() {
  const { registerStudent } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = RegisterSchema.safeParse({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check registration details');
      return;
    }
    setError('');
    try {
      await registerStudent({
        fullName: parsed.data.fullName,
        username: parsed.data.username,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      navigate('/verify-email');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <main className="py-14">
      <Container className="max-w-lg space-y-6">
        <TimecodeBadge label={`${BRAND.name} // STUDENT REGISTRATION`} />

        <GlassPlate variant="chamfer" highlight className="space-y-6 p-7 sm:p-9">
          <div>
            <TechnicalLabel>CREATE YOUR CREATOR ACCOUNT</TechnicalLabel>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase text-ink">
              Join THE 2BHK VERSE.
            </h1>
            <div
              className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-[10px] text-inkMuted"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>
                Security Policy: Self-registration always provisions a Student role only.
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="mb-1 block font-mono text-xs text-inkMuted">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Riya Sen"
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="reg-user" className="mb-1 block font-mono text-xs text-inkMuted">
                  Creator Handle
                </label>
                <input
                  id="reg-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="riyasen.cuts"
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block font-mono text-xs text-inkMuted">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="creator@domain.com"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-pass" className="mb-1 block font-mono text-xs text-inkMuted">
                  Password (8+ chars, 1 Upper, 1 Num)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="mb-1 block font-mono text-xs text-inkMuted">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="font-mono text-xs text-rose-400">
                {error}
              </p>
            )}

            <ActionButton
              type="submit"
              size="lg"
              className="w-full"
              icon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
              showArrow
            >
              Create Student Account
            </ActionButton>
          </form>

          <p className="text-center text-xs text-inkMuted">
            Already enrolled?{' '}
            <Link to="/login" className="font-bold text-accent hover:underline">
              Sign In
            </Link>
          </p>
        </GlassPlate>
      </Container>
    </main>
  );
}

export function VerifyEmailPage() {
  const { user, verifyEmailCode } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [resent, setResent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await verifyEmailCode(code);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError('');
    navigate('/student');
  };

  return (
    <main className="py-14">
      <Container className="max-w-md space-y-6">
        <GlassPlate variant="chamfer" highlight className="space-y-5 p-7 sm:p-9">
          <MailCheck className="h-10 w-10 text-accent" aria-hidden="true" />
          <h1 className="font-display text-2xl font-extrabold uppercase text-ink">
            Verify Your Email.
          </h1>
          <p className="text-sm text-inkMuted">
            Enter the 6-digit verification code sent to{' '}
            <strong className="text-ink">{user?.email ?? 'your email'}</strong> (Preview: enter any 6 digits, e.g., <code className="text-accent">284910</code>).
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label htmlFor="verify-code" className="sr-only">
              6-digit verification code
            </label>
            <input
              id="verify-code"
              type="text"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="284910"
              className="w-full rounded-xl px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-ink focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            />

            {error && (
              <p role="alert" className="font-mono text-xs text-rose-400">
                {error}
              </p>
            )}
            {resent && (
              <p role="status" className="font-mono text-xs text-accent">
                Verification code re-dispatched (preview simulation).
              </p>
            )}

            <ActionButton type="submit" className="w-full" showArrow>
              Verify &amp; Enter Student Hub
            </ActionButton>
          </form>

          <button
            type="button"
            onClick={() => setResent(true)}
            className="w-full text-center font-mono text-xs text-inkMuted hover:text-accent"
          >
            Resend verification code
          </button>
        </GlassPlate>
      </Container>
    </main>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = PasswordRecoverySchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid email');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <main className="py-14">
      <Container className="max-w-md space-y-6">
        <GlassPlate variant="chamfer" highlight className="space-y-5 p-7 sm:p-9">
          <KeyRound className="h-10 w-10 text-accent" aria-hidden="true" />
          <h1 className="font-display text-2xl font-extrabold uppercase text-ink">
            Password Recovery.
          </h1>

          {sent ? (
            <div role="status" className="space-y-4">
              <div className="flex items-start gap-2 text-sm text-accent">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <span>
                  If an account matches <strong>{email}</strong>, a recovery link has been queued (transactional delivery connects in Phase 9).
                </span>
              </div>
              <ActionButton to="/login" variant="outline" size="sm">
                Return to Sign In
              </ActionButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-sm text-inkMuted">
                Enter your registered email to receive a time-limited password reset link.
              </p>
              <div>
                <label htmlFor="recover-email" className="sr-only">
                  Account Email
                </label>
                <input
                  id="recover-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-xl px-4 py-3 text-sm text-ink focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              {error && (
                <p role="alert" className="font-mono text-xs text-rose-400">
                  {error}
                </p>
              )}

              <ActionButton type="submit" className="w-full" showArrow>
                Send Recovery Link
              </ActionButton>
            </form>
          )}
        </GlassPlate>
      </Container>
    </main>
  );
}
