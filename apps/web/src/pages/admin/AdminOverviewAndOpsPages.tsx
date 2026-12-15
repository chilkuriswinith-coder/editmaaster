import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Gift,
  Plus,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ROLES, SOFTWARE_TRACKS } from '@2bhk/shared';
import { useAuth } from '../../app/providers/AuthProvider';
import { apiRequest } from '../../services/apiClient';
import { AdminControlShell } from '../../layouts/AdminControlShell';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { ActionButton } from '../../components/buttons/ActionButton';

interface OverviewKpis {
  totalUsers: number;
  publishedCourses: number;
  activeEnrollments: number;
  assignmentSubmissions: number;
  giveawayEntries: number;
  pendingReports: number;
  totalAiTokens: number;
}

export function AdminOverviewPage() {
  const { apiToken } = useAuth();
  const [kpis, setKpis] = useState<OverviewKpis | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!apiToken) return;
    apiRequest<{ kpis: OverviewKpis }>('/api/v1/admin/overview', { token: apiToken })
      .then((res) => setKpis(res.kpis))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load KPIs'));
  }, [apiToken]);

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <GlassPlate variant="chamfer" highlight className="p-6 sm:p-8">
          <TechnicalLabel>EXECUTIVE TELEMETRY // REAL-TIME BACKEND</TechnicalLabel>
          <h1 className="mt-2 font-display text-[clamp(1.5rem,4vw,2.75rem)] font-extrabold uppercase text-ink">
            Owner Control Centre.
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-inkMuted">
            Full architectural authority over THE 2BHK VERSE dynamic themes, homepage composition, courses, giveaways, AI provider credentials, and security logs.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ActionButton to="/admin/themes" showArrow>
              Open Theme Studio
            </ActionButton>
            <ActionButton to="/admin/homepage" variant="outline">
              Homepage Builder
            </ActionButton>
            <ActionButton to="/admin/ai" variant="glass">
              Configure AI Studio
            </ActionButton>
          </div>
        </GlassPlate>

        {error && (
          <p role="alert" className="font-mono text-xs text-rose-400">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[
            { label: 'TOTAL USERS', val: kpis?.totalUsers ?? '—' },
            { label: 'COURSES', val: kpis?.publishedCourses ?? '—' },
            { label: 'ENROLLMENTS', val: kpis?.activeEnrollments ?? '—' },
            { label: 'SUBMISSIONS', val: kpis?.assignmentSubmissions ?? '—' },
            { label: 'GIVEAWAY TICKETS', val: kpis?.giveawayEntries ?? '—' },
            { label: 'OPEN REPORTS', val: kpis?.pendingReports ?? '—' },
            { label: 'AI TOKENS USED', val: kpis?.totalAiTokens ?? '—' },
          ].map((stat) => (
            <GlassPlate key={stat.label} className="p-5">
              <span className="font-mono text-[10px] text-inkSubtle">{stat.label}</span>
              <span className="mt-2 block font-display text-3xl font-extrabold text-ink">
                {stat.val}
              </span>
            </GlassPlate>
          ))}
        </div>
      </div>
    </AdminControlShell>
  );
}

export function AdminAnalyticsPage() {
  return <AdminOverviewPage />;
}

export function AdminUsersPage() {
  const { apiToken } = useAuth();
  const [users, setUsers] = useState<
    Array<{
      id: string;
      email: string;
      is_owner: boolean;
      status: string;
      roles: string[];
      profile: { username: string; display_name: string } | null;
    }>
  >([]);
  const [notice, setNotice] = useState('');

  const loadUsers = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{ users: typeof users }>('/api/v1/admin/users', {
        token: apiToken,
      });
      setUsers(res.users);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load users');
    }
  }, [apiToken]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId: string, role: 'student' | 'instructor') => {
    if (!apiToken) return;
    setNotice('');
    try {
      await apiRequest(`/api/v1/admin/users/${userId}/role`, {
        method: 'PATCH',
        token: apiToken,
        body: { role },
      });
      setNotice(`Role updated to ${role}.`);
      await loadUsers();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Role update rejected');
    }
  };

  const handleStatusToggle = async (userId: string, current: string) => {
    if (!apiToken) return;
    const next = current === 'active' ? 'suspended' : 'active';
    try {
      await apiRequest(`/api/v1/admin/users/${userId}/status`, {
        method: 'PATCH',
        token: apiToken,
        body: { status: next },
      });
      setNotice(`User status set to ${next}.`);
      await loadUsers();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Status update rejected');
    }
  };

  return (
    <AdminControlShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <TechnicalLabel>IDENTITY GOVERNANCE</TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              Users &amp; Roles.
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
            <Users className="h-4 w-4" />
            {users.length} Accounts
          </span>
        </div>

        {notice && (
          <p role="status" className="font-mono text-xs text-accent">
            {notice}
          </p>
        )}

        <div className="space-y-3">
          {users.map((u) => (
            <GlassPlate
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <p className="font-heading text-base font-bold text-ink">
                  {u.profile?.display_name ?? u.email}{' '}
                  <span className="font-mono text-xs text-accent">
                    @{u.profile?.username ?? 'user'}
                  </span>
                </p>
                <p className="font-mono text-xs text-inkMuted">
                  {u.email} · Roles: {u.roles.join(', ')} · Status: {u.status}
                </p>
              </div>
              {u.is_owner ? (
                <span className="rounded-full bg-accent px-3 py-1 font-mono text-[10px] font-bold text-accentFg">
                  SOLE OWNER
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleRoleChange(
                        u.id,
                        u.roles.includes(ROLES.INSTRUCTOR) ? 'student' : 'instructor'
                      )
                    }
                    className="rounded-full bg-canvas px-3 py-1.5 font-mono text-[10px] text-ink hover:text-accent"
                    style={{ border: '1px solid var(--border-subtle)' }}
                  >
                    Switch to {u.roles.includes(ROLES.INSTRUCTOR) ? 'Student' : 'Instructor'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStatusToggle(u.id, u.status)}
                    className="rounded-full bg-canvas px-3 py-1.5 font-mono text-[10px] text-rose-300 hover:bg-rose-500/10"
                    style={{ border: '1px solid var(--border-subtle)' }}
                  >
                    {u.status === 'active' ? 'Suspend' : 'Restore'}
                  </button>
                </div>
              )}
            </GlassPlate>
          ))}
        </div>
      </div>
    </AdminControlShell>
  );
}

export function AdminCoursesPage() {
  const { apiToken } = useAuth();
  const [courses, setCourses] = useState<
    Array<{
      id: string;
      slug: string;
      title: string;
      level: string;
      price_inr: number;
      is_published: boolean;
    }>
  >([]);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categorySlug, setCategorySlug] = useState(SOFTWARE_TRACKS[0].slug);
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [priceInr, setPriceInr] = useState('5999');
  const [statusMsg, setStatusMsg] = useState('');

  const loadCourses = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{ courses: typeof courses }>('/api/v1/admin/courses', {
        token: apiToken,
      });
      setCourses(res.courses);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to load courses');
    }
  }, [apiToken]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!apiToken) return;
    setStatusMsg('');
    try {
      await apiRequest('/api/v1/admin/courses', {
        method: 'POST',
        token: apiToken,
        body: {
          slug:
            slug.trim() ||
            title
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-'),
          title,
          subtitle: 'Studio-calibrated creative workflow masterclass.',
          overview: 'Structured modules, downloadable footage, and practical assessments inside THE 2BHK VERSE.',
          level,
          categorySlug,
          priceInr: Number(priceInr) || 4999,
          anchorPriceInr: (Number(priceInr) || 4999) * 2,
          accentHex: '#A855F7',
          isPublished: true,
          isFeatured: true,
        },
      });
      setTitle('');
      setSlug('');
      setStatusMsg('Course published to catalog.');
      await loadCourses();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to create course');
    }
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div>
          <TechnicalLabel>COURSE STUDIO</TechnicalLabel>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
            Catalog &amp; Curriculum.
          </h1>
        </div>

        <GlassPlate variant="chamfer" className="p-6">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-c-title" className="mb-1 block font-mono text-xs text-inkMuted">
                Course Title
              </label>
              <input
                id="admin-c-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Blender Procedural Motion Nodes"
                className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              />
            </div>

            <div>
              <label htmlFor="admin-c-slug" className="mb-1 block font-mono text-xs text-inkMuted">
                URL Slug
              </label>
              <input
                id="admin-c-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="blender-procedural-nodes"
                className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              />
            </div>

            <div>
              <label htmlFor="admin-c-cat" className="mb-1 block font-mono text-xs text-inkMuted">
                Software Track
              </label>
              <select
                id="admin-c-cat"
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                {SOFTWARE_TRACKS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="admin-c-lvl" className="mb-1 block font-mono text-xs text-inkMuted">
                  Level
                </label>
                <select
                  id="admin-c-lvl"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                  className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label htmlFor="admin-c-price" className="mb-1 block font-mono text-xs text-inkMuted">
                  Price (INR)
                </label>
                <input
                  id="admin-c-price"
                  type="number"
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              {statusMsg ? (
                <p role="status" className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                  <CheckCircle2 className="h-4 w-4" />
                  {statusMsg}
                </p>
              ) : (
                <span className="font-mono text-xs text-inkSubtle">
                  Published directly to PostgreSQL course catalog.
                </span>
              )}
              <ActionButton type="submit" icon={<Plus className="h-4 w-4" />}>
                Publish New Course
              </ActionButton>
            </div>
          </form>
        </GlassPlate>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {courses.map((c) => (
            <GlassPlate key={c.id} className="space-y-1 p-5">
              <div className="flex items-center justify-between font-mono text-[10px] text-accent">
                <span>{c.level}</span>
                <span>INR {c.price_inr}</span>
              </div>
              <h2 className="font-heading text-base font-bold text-ink">{c.title}</h2>
              <p className="font-mono text-xs text-inkSubtle">/{c.slug}</p>
            </GlassPlate>
          ))}
        </div>
      </div>
    </AdminControlShell>
  );
}

export function AdminGiveawaysPage() {
  const { apiToken } = useAuth();
  const [giveaways, setGiveaways] = useState<
    Array<{
      id: string;
      slug: string;
      title: string;
      status: string;
      entryCount: number;
      seed_hash: string;
    }>
  >([]);
  const [title, setTitle] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    if (import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{ giveaways: typeof giveaways }>('/api/v1/giveaways');
      setGiveaways(res.giveaways);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load giveaways');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDrawWinners = async (id: string) => {
    if (!apiToken) return;
    setNotice('');
    try {
      const res = await apiRequest<{ winners: Array<{ ticket_code: string }> }>(
        `/api/v1/admin/giveaways/${id}/draw-winners`,
        { method: 'POST', token: apiToken }
      );
      setNotice(
        `CSPRNG Draw Completed! Selected tickets: ${res.winners.map((w) => w.ticket_code).join(', ')}`
      );
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Winner draw blocked');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!apiToken || !title.trim()) return;
    await apiRequest('/api/v1/admin/giveaways', {
      method: 'POST',
      token: apiToken,
      body: {
        slug: title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
        title,
        category: 'LUT Packs',
        bannerSubtitle: 'Official studio drop exclusively for verified creators.',
        prizeDetails: ['Studio Preset Pack', '1-Year Pro Tool License'],
        eligibilityRules: 'Strictly one verified ticket per creator account.',
        daysOpen: 14,
        maxWinners: 3,
      },
    });
    setTitle('');
    setNotice('Giveaway created with cryptographic seed commitment.');
    await load();
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <TechnicalLabel>GIVEAWAY OPERATIONS</TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              Giveaways &amp; Draws.
            </h1>
          </div>
          <Gift className="h-6 w-6 text-accent" aria-hidden="true" />
        </div>

        <GlassPlate className="p-5">
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="New Year Pro Transition & SFX Vault"
              className="min-w-[240px] flex-1 rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
            <ActionButton type="submit" size="sm" icon={<Plus className="h-4 w-4" />}>
              Launch Drop
            </ActionButton>
          </form>
        </GlassPlate>

        {notice && (
          <p role="status" className="font-mono text-xs text-accent">
            {notice}
          </p>
        )}

        <div className="space-y-3">
          {giveaways.map((g) => (
            <GlassPlate
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <span className="font-mono text-[10px] text-accent">
                  {g.status} · {g.entryCount} Entries · {g.seed_hash}
                </span>
                <h2 className="font-heading text-base font-bold text-ink">{g.title}</h2>
              </div>
              {g.status !== 'COMPLETED' && (
                <ActionButton
                  size="sm"
                  onClick={() => void handleDrawWinners(g.id)}
                  icon={<Trophy className="h-3.5 w-3.5" />}
                >
                  CSPRNG Winner Draw
                </ActionButton>
              )}
            </GlassPlate>
          ))}
        </div>
      </div>
    </AdminControlShell>
  );
}

export function AdminModerationPage() {
  const { apiToken } = useAuth();
  const [reports, setReports] = useState<
    Array<{
      id: string;
      target_type: string;
      target_id: string;
      reason: string;
      details: string;
      status: string;
      reporter_email: string | null;
    }>
  >([]);

  const load = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{ reports: typeof reports }>(
        '/api/v1/admin/moderation/reports',
        { token: apiToken }
      );
      setReports(res.reports);
    } catch {
      setReports([]);
    }
  }, [apiToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (
    id: string,
    action: 'reviewed_keep' | 'removed_content' | 'dismissed'
  ) => {
    if (!apiToken) return;
    await apiRequest(`/api/v1/admin/moderation/reports/${id}`, {
      method: 'PATCH',
      token: apiToken,
      body: { action },
    });
    await load();
  };

  return (
    <AdminControlShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <TechnicalLabel>COMMUNITY TRUST &amp; SAFETY</TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              Moderation Queue.
            </h1>
          </div>
          <ShieldAlert className="h-6 w-6 text-accent" aria-hidden="true" />
        </div>

        {reports.length === 0 ? (
          <GlassPlate className="p-8 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-accent" />
            <p className="mt-2 font-heading text-base font-bold text-ink">
              Zero Pending Abuse Reports
            </p>
            <p className="mt-1 text-xs text-inkMuted">
              Community submissions and lesson comments are clean.
            </p>
          </GlassPlate>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <GlassPlate key={r.id} className="space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-accent">
                    {r.reason} · Status: {r.status}
                  </span>
                  <span className="font-mono text-[10px] text-inkSubtle">
                    Reporter: {r.reporter_email ?? 'Anonymous'}
                  </span>
                </div>
                <p className="text-sm text-ink">{r.details}</p>
                {r.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <ActionButton
                      size="sm"
                      variant="outline"
                      onClick={() => void act(r.id, 'reviewed_keep')}
                    >
                      Keep Content
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      onClick={() => void act(r.id, 'removed_content')}
                    >
                      Remove Target
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      variant="glass"
                      onClick={() => void act(r.id, 'dismissed')}
                    >
                      Dismiss Report
                    </ActionButton>
                  </div>
                )}
              </GlassPlate>
            ))}
          </div>
        )}
      </div>
    </AdminControlShell>
  );
}
