import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ROLES, type UserRole } from '@2bhk/shared';
import { ApiError, apiRequest } from '../../services/apiClient';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  username: string;
  role: UserRole;
  isOwner?: boolean;
  emailVerified: boolean;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  headline: string;
  bio: string;
  portfolioPublic: boolean;
}

interface LoginApiResult {
  status: 'authenticated' | 'mfa_required' | 'api_unreachable';
  user?: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  apiToken: string | null;
  mfaPending: boolean;
  stepUpUntilMs: number;
  isAuthenticated: boolean;
  loginWithApi: (email: string, password: string) => Promise<LoginApiResult>;
  verifyOwnerMfa: (code: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  loginPreview: (payload: {
    email: string;
    role?: Extract<UserRole, 'student' | 'instructor'>;
  }) => void;
  registerStudent: (payload: {
    fullName: string;
    username: string;
    email: string;
    password?: string;
  }) => Promise<void>;
  verifyEmailCode: (code: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  updateProfile: (
    patch: Partial<
      Pick<AuthUser, 'fullName' | 'headline' | 'bio' | 'skillLevel' | 'portfolioPublic'>
    >
  ) => void;
  logout: () => void;
}

const STORAGE_KEY = '2bhk_auth_session_v1';
const TOKEN_KEY = '2bhk_api_token_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [apiToken, setApiToken] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [mfaPending, setMfaPending] = useState(false);
  const [stepUpUntilMs, setStepUpUntilMs] = useState(0);

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthUser;
      // Never accept client-side OWNER_ADMIN spoofing without an active server bearer token
      const hasToken = Boolean(window.sessionStorage.getItem(TOKEN_KEY));
      if (parsed.role === ROLES.OWNER_ADMIN && !hasToken) {
        return { ...parsed, role: ROLES.STUDENT, isOwner: false };
      }
      return parsed;
    } catch {
      return null;
    }
  });

  // Re-validate Owner session with backend if token exists on load
  useEffect(() => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    apiRequest<{
      user: {
        userId: string;
        email: string;
        isOwner: boolean;
        mfaEnabled: boolean;
        mfaVerified: boolean;
        roles: UserRole[];
        stepUpValid: boolean;
        profile: {
          username: string;
          display_name: string;
          headline: string;
          bio: string;
          skill_level: 'Beginner' | 'Intermediate' | 'Advanced';
          portfolio_public: boolean;
        } | null;
      };
    }>('/api/v1/auth/me', { token: apiToken })
      .then((res) => {
        const u = res.user;
        if (u.isOwner && u.mfaEnabled && !u.mfaVerified) {
          setMfaPending(true);
          return;
        }
        const role: UserRole = u.isOwner
          ? ROLES.OWNER_ADMIN
          : u.roles.includes(ROLES.INSTRUCTOR)
            ? ROLES.INSTRUCTOR
            : ROLES.STUDENT;
        if (u.stepUpValid) {
          setStepUpUntilMs(Date.now() + 9 * 60 * 1000);
        }
        setUser({
          id: u.userId,
          email: u.email,
          fullName: u.profile?.display_name ?? u.email,
          username: u.profile?.username ?? 'creator',
          role,
          isOwner: u.isOwner,
          emailVerified: true,
          skillLevel: u.profile?.skill_level ?? 'Intermediate',
          headline: u.profile?.headline ?? 'Creative Director',
          bio: u.profile?.bio ?? '',
          portfolioPublic: u.profile?.portfolio_public ?? true,
        });
      })
      .catch(() => {
        // Expired or invalid server token clears Owner privilege safely
        setApiToken(null);
        setUser((prev) =>
          prev?.role === ROLES.OWNER_ADMIN ? null : prev
        );
      });
  }, [apiToken]);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      if (apiToken) {
        window.sessionStorage.setItem(TOKEN_KEY, apiToken);
      } else {
        window.sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user, apiToken]);

  const loginWithApi = useCallback(
    async (email: string, password: string): Promise<LoginApiResult> => {
      try {
        const res = await apiRequest<{
          accessToken: string;
          mfaRequired: boolean;
          user: {
            id: string;
            email: string;
            fullName: string;
            username: string;
            role: UserRole;
            isOwner: boolean;
            emailVerified: boolean;
          };
        }>('/api/v1/auth/login', {
          method: 'POST',
          body: { email, password },
        });

        setApiToken(res.accessToken);
        const mappedUser: AuthUser = {
          id: res.user.id,
          email: res.user.email,
          fullName: res.user.fullName,
          username: res.user.username,
          role: res.user.role,
          isOwner: res.user.isOwner,
          emailVerified: res.user.emailVerified,
          skillLevel: res.user.isOwner ? 'Advanced' : 'Intermediate',
          headline: res.user.isOwner ? 'Founder & Sole Owner' : 'Creative Editor',
          bio: '',
          portfolioPublic: true,
        };

        if (res.mfaRequired) {
          setMfaPending(true);
          setUser(null);
          return { status: 'mfa_required', user: mappedUser };
        }

        setMfaPending(false);
        setUser(mappedUser);
        return { status: 'authenticated', user: mappedUser };
      } catch (err) {
        if (err instanceof ApiError && err.status === 0) {
          return { status: 'api_unreachable' };
        }
        throw err;
      }
    },
    []
  );

  const verifyOwnerMfa = useCallback(
    async (code: string): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!apiToken) {
        return { ok: false, error: 'Sign in with password first before verifying TOTP.' };
      }
      try {
        const res = await apiRequest<{
          accessToken: string;
          mfaVerified: boolean;
          stepUpMinutes: number;
        }>('/api/v1/auth/mfa/verify', {
          method: 'POST',
          token: apiToken,
          body: { code: code.trim() },
        });

        setApiToken(res.accessToken);
        setMfaPending(false);
        setStepUpUntilMs(Date.now() + res.stepUpMinutes * 60 * 1000);

        const me = await apiRequest<{
          user: {
            userId: string;
            email: string;
            isOwner: boolean;
            roles: UserRole[];
            profile: {
              username: string;
              display_name: string;
              headline: string;
              bio: string;
              skill_level: 'Beginner' | 'Intermediate' | 'Advanced';
              portfolio_public: boolean;
            } | null;
          };
        }>('/api/v1/auth/me', { token: res.accessToken });

        setUser({
          id: me.user.userId,
          email: me.user.email,
          fullName: me.user.profile?.display_name ?? 'Studio Owner',
          username: me.user.profile?.username ?? 'owner.2bhk',
          role: me.user.isOwner ? ROLES.OWNER_ADMIN : ROLES.STUDENT,
          isOwner: me.user.isOwner,
          emailVerified: true,
          skillLevel: me.user.profile?.skill_level ?? 'Advanced',
          headline: me.user.profile?.headline ?? 'Founder & Sole Owner',
          bio: me.user.profile?.bio ?? '',
          portfolioPublic: me.user.profile?.portfolio_public ?? true,
        });

        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Invalid TOTP verification code.',
        };
      }
    },
    [apiToken]
  );

  const loginPreview = useCallback(
    (payload: {
      email: string;
      role?: Extract<UserRole, 'student' | 'instructor'>;
    }) => {
      const role = payload.role === ROLES.INSTRUCTOR ? ROLES.INSTRUCTOR : ROLES.STUDENT;
      const handleBase =
        payload.email.split('@')[0]?.replace(/[^a-z0-9._]/gi, '').toLowerCase() ||
        'creator';
      setApiToken(null);
      setMfaPending(false);
      setUser({
        id: role === ROLES.INSTRUCTOR ? 'instructor-sana-1' : 'student-preview-1',
        email: payload.email.trim().toLowerCase(),
        fullName: role === ROLES.INSTRUCTOR ? 'Sana Kapoor (Instructor)' : 'Arjun Deshmukh',
        username: role === ROLES.INSTRUCTOR ? 'sana.motion' : handleBase,
        role,
        emailVerified: true,
        skillLevel: 'Intermediate',
        headline:
          role === ROLES.INSTRUCTOR
            ? 'Principal Motion Graphics Designer'
            : 'Video Editor & Motion Creator',
        bio: 'Crafting narrative commercial edits, speed-graph motion titles, and calibrated 10-bit color looks.',
        portfolioPublic: true,
      });
    },
    []
  );

  const registerStudent = useCallback(
    async (payload: {
      fullName: string;
      username: string;
      email: string;
      password?: string;
    }) => {
      if (payload.password && import.meta.env.MODE !== 'test') {
        try {
          const res = await apiRequest<{
            accessToken: string;
            user: {
              id: string;
              email: string;
              fullName: string;
              username: string;
              emailVerified: boolean;
            };
          }>('/api/v1/auth/register', {
            method: 'POST',
            body: {
              fullName: payload.fullName,
              username: payload.username,
              email: payload.email,
              password: payload.password,
              confirmPassword: payload.password,
            },
          });
          setApiToken(res.accessToken);
          setUser({
            id: res.user.id,
            email: res.user.email,
            fullName: res.user.fullName,
            username: res.user.username,
            role: ROLES.STUDENT,
            emailVerified: res.user.emailVerified,
            skillLevel: 'Beginner',
            headline: 'Aspiring Creative Editor',
            bio: 'Building software mastery inside THE 2BHK VERSE.',
            portfolioPublic: true,
          });
          return;
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 0)) {
            throw err;
          }
        }
      }

      setUser({
        id: `student-${Date.now()}`,
        email: payload.email.trim().toLowerCase(),
        fullName: payload.fullName.trim(),
        username: payload.username.trim().toLowerCase(),
        role: ROLES.STUDENT,
        emailVerified: false,
        skillLevel: 'Beginner',
        headline: 'Aspiring Creative Editor',
        bio: 'Building software mastery inside THE 2BHK VERSE.',
        portfolioPublic: true,
      });
    },
    []
  );

  const verifyEmailCode = useCallback(
    async (code: string): Promise<{ ok: true } | { ok: false; error: string }> => {
      const cleaned = code.trim();
      if (!/^\d{6}$/.test(cleaned)) {
        return { ok: false, error: 'Enter a valid 6-digit verification code (e.g., 284910).' };
      }
      if (apiToken) {
        try {
          await apiRequest('/api/v1/auth/verify-email', {
            method: 'POST',
            token: apiToken,
            body: { code: cleaned },
          });
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 0)) {
            return {
              ok: false,
              error: err instanceof Error ? err.message : 'Verification failed',
            };
          }
        }
      }
      setUser((prev) => (prev ? { ...prev, emailVerified: true } : prev));
      return { ok: true };
    },
    [apiToken]
  );

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<AuthUser, 'fullName' | 'headline' | 'bio' | 'skillLevel' | 'portfolioPublic'>
      >
    ) => {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    []
  );

  const logout = useCallback(() => {
    if (apiToken && import.meta.env.MODE !== 'test') {
      void apiRequest('/api/v1/auth/logout', { method: 'POST', token: apiToken }).catch(
        () => undefined
      );
    }
    setApiToken(null);
    setMfaPending(false);
    setStepUpUntilMs(0);
    setUser(null);
  }, [apiToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      apiToken,
      mfaPending,
      stepUpUntilMs,
      isAuthenticated: Boolean(user),
      loginWithApi,
      verifyOwnerMfa,
      loginPreview,
      registerStudent,
      verifyEmailCode,
      updateProfile,
      logout,
    }),
    [
      user,
      apiToken,
      mfaPending,
      stepUpUntilMs,
      loginWithApi,
      verifyOwnerMfa,
      loginPreview,
      registerStudent,
      verifyEmailCode,
      updateProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
