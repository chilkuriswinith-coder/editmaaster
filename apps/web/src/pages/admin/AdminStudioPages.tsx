import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  FolderOpen,
  History,
  Laptop,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Upload,
} from 'lucide-react';
import type { ThemeId } from '@2bhk/shared';
import {
  DEFAULT_MOTION,
  DEFAULT_TYPOGRAPHY,
  THEME_ORDER,
  type MotionPresetTokens,
  type ThemeDefinition,
  type TypographyPreset,
} from '@2bhk/design-tokens';
import { useAuth } from '../../app/providers/AuthProvider';
import { useTheme, type HomepageSectionConfig } from '../../app/providers/ThemeProvider';
import { apiRequest } from '../../services/apiClient';
import { AdminControlShell } from '../../layouts/AdminControlShell';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { ActionButton } from '../../components/buttons/ActionButton';

interface ThemeApiRecord {
  id: string;
  slug: ThemeId;
  name: string;
  is_active: boolean;
  draft_tokens: ThemeDefinition;
  published_tokens: ThemeDefinition;
  versions: Array<{
    id: string;
    version_num: number;
    note: string;
    created_at: string;
  }>;
}

export function AdminThemeStudioPage() {
  const { apiToken } = useAuth();
  const { themes, themeId, applyThemeOverride, syncFromBackend } = useTheme();
  const [records, setRecords] = useState<ThemeApiRecord[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<ThemeId>(themeId);
  const [draft, setDraft] = useState<ThemeDefinition>(
    () => themes.find((t) => t.id === themeId) ?? themes[0]
  );
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    'desktop'
  );
  const [statusMsg, setStatusMsg] = useState('');

  const loadThemes = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{ themes: ThemeApiRecord[] }>('/api/v1/admin/themes', {
        token: apiToken,
      });
      setRecords(res.themes);
      const match = res.themes.find((r) => r.slug === selectedSlug);
      if (match?.draft_tokens) {
        setDraft(match.draft_tokens);
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to sync themes from server');
    }
  }, [apiToken, selectedSlug]);

  useEffect(() => {
    void loadThemes();
  }, [loadThemes]);

  const handleSelectTheme = (slug: ThemeId) => {
    setSelectedSlug(slug);
    const apiMatch = records.find((r) => r.slug === slug);
    const fallback = themes.find((t) => t.id === slug) ?? themes[0];
    setDraft(apiMatch?.draft_tokens ?? fallback);
    applyThemeOverride(slug, apiMatch?.draft_tokens ?? fallback);
    setStatusMsg(`Live previewing ${slug}.`);
  };

  const updatePaletteField = (
    key: keyof ThemeDefinition['palette'],
    val: string
  ) => {
    const next: ThemeDefinition = {
      ...draft,
      palette: { ...draft.palette, [key]: val },
    };
    setDraft(next);
    applyThemeOverride(selectedSlug, next);
  };

  const handleSaveDraft = async () => {
    if (!apiToken) return;
    setStatusMsg('');
    try {
      await apiRequest(`/api/v1/admin/themes/${selectedSlug}/draft`, {
        method: 'PUT',
        token: apiToken,
        body: draft,
      });
      setStatusMsg('Draft saved to server (unpublished).');
      await loadThemes();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Draft save rejected by schema guard');
    }
  };

  const handlePublish = async () => {
    if (!apiToken) return;
    setStatusMsg('');
    try {
      await apiRequest(`/api/v1/admin/themes/${selectedSlug}/draft`, {
        method: 'PUT',
        token: apiToken,
        body: draft,
      });
      await apiRequest(`/api/v1/admin/themes/${selectedSlug}/publish`, {
        method: 'POST',
        token: apiToken,
        body: { note: `Owner Studio publish (${draft.name})`, activate: true },
      });
      setStatusMsg(`Published and activated ${draft.name} live across all visitors.`);
      await syncFromBackend();
      await loadThemes();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Publish failed (verify TOTP step-up)');
    }
  };

  const handleRollback = async (versionId: string) => {
    if (!apiToken) return;
    try {
      const res = await apiRequest<{ tokens: ThemeDefinition; rolledBackToVersion: number }>(
        `/api/v1/admin/themes/${selectedSlug}/rollback/${versionId}`,
        { method: 'POST', token: apiToken }
      );
      setDraft(res.tokens);
      applyThemeOverride(selectedSlug, res.tokens);
      setStatusMsg(`Rolled back ${selectedSlug} to v${res.rolledBackToVersion}.`);
      await syncFromBackend();
      await loadThemes();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Rollback failed');
    }
  };

  const currentVersions =
    records.find((r) => r.slug === selectedSlug)?.versions ?? [];

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <TechnicalLabel>FOUR-UNIVERSE VISUAL SYSTEM</TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              Theme Studio.
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {THEME_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTheme(id)}
                className={`rounded-full px-3 py-1.5 font-mono text-[10px] uppercase transition-colors ${
                  selectedSlug === id
                    ? 'bg-accent text-accentFg'
                    : 'bg-surface text-inkMuted hover:text-ink'
                }`}
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                {id.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Palette & 3D Material Editor */}
          <GlassPlate variant="chamfer" className="space-y-5 p-6 xl:col-span-6">
            <h2 className="font-heading text-lg font-bold text-ink">
              Palette, Lighting &amp; 3D Materials ({draft.code})
            </h2>

            <div className="grid grid-cols-2 gap-4">
              {(
                [
                  ['canvas', 'Canvas Base'],
                  ['surface', 'Surface Card'],
                  ['primary', 'Primary Accent'],
                  ['secondary', 'Secondary Glow'],
                  ['textPrimary', 'Primary Text'],
                  ['primaryHover', 'Hover Accent'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="block space-y-1">
                  <span className="font-mono text-[10px] text-inkMuted">{label}</span>
                  <div className="flex items-center gap-2 rounded-xl bg-canvas px-2.5 py-1.5" style={{ border: '1px solid var(--border-subtle)' }}>
                    <input
                      type="color"
                      value={draft.palette[field]}
                      onChange={(e) => updatePaletteField(field, e.target.value)}
                      className="h-7 w-9 cursor-pointer bg-transparent"
                    />
                    <span className="font-mono text-xs text-ink">{draft.palette[field]}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="font-mono text-[10px] text-inkMuted">
                  3D Metalness ({draft.material3d.metalness})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={draft.material3d.metalness}
                  onChange={(e) => {
                    const next = {
                      ...draft,
                      material3d: { ...draft.material3d, metalness: Number(e.target.value) },
                    };
                    setDraft(next);
                    applyThemeOverride(selectedSlug, next);
                  }}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] text-inkMuted">
                  3D Roughness ({draft.material3d.roughness})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={draft.material3d.roughness}
                  onChange={(e) => {
                    const next = {
                      ...draft,
                      material3d: { ...draft.material3d, roughness: Number(e.target.value) },
                    };
                    setDraft(next);
                    applyThemeOverride(selectedSlug, next);
                  }}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] text-inkMuted">
                  Rim Glow ({draft.material3d.emissiveIntensity})
                </label>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.05}
                  value={draft.material3d.emissiveIntensity}
                  onChange={(e) => {
                    const next = {
                      ...draft,
                      material3d: {
                        ...draft.material3d,
                        emissiveIntensity: Number(e.target.value),
                      },
                    };
                    setDraft(next);
                    applyThemeOverride(selectedSlug, next);
                  }}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
            </div>

            {statusMsg && (
              <p role="status" className="font-mono text-xs text-accent">
                {statusMsg}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <ActionButton
                variant="outline"
                size="sm"
                icon={<Save className="h-3.5 w-3.5" />}
                onClick={() => void handleSaveDraft()}
              >
                Save Draft
              </ActionButton>
              <ActionButton size="sm" onClick={() => void handlePublish()} showArrow>
                Publish &amp; Activate
              </ActionButton>
            </div>
          </GlassPlate>

          {/* Responsive Device Live Preview */}
          <GlassPlate className="space-y-4 p-6 xl:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                <Eye className="h-4 w-4" />
                Live Responsive Viewport Preview
              </span>
              <div className="flex gap-1.5">
                {(
                  [
                    ['desktop', Laptop],
                    ['tablet', Tablet],
                    ['mobile', Smartphone],
                  ] as const
                ).map(([vp, Icon]) => (
                  <button
                    key={vp}
                    type="button"
                    aria-label={`Preview ${vp}`}
                    onClick={() => setPreviewViewport(vp)}
                    className={`rounded-lg p-2 ${
                      previewViewport === vp
                        ? 'bg-accent text-accentFg'
                        : 'bg-canvas text-inkMuted'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-center overflow-hidden rounded-2xl bg-black/50 p-4">
              <div
                className="space-y-4 rounded-2xl p-5 transition-all duration-300"
                style={{
                  width:
                    previewViewport === 'mobile'
                      ? '290px'
                      : previewViewport === 'tablet'
                        ? '420px'
                        : '100%',
                  backgroundColor: draft.palette.canvas,
                  color: draft.palette.textPrimary,
                  border: `1px solid ${draft.palette.borderStrong}`,
                  boxShadow: `0 0 36px ${draft.palette.glowPrimary}`,
                }}
              >
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px]"
                  style={{
                    backgroundColor: draft.palette.surface,
                    color: draft.palette.primary,
                    border: `1px solid ${draft.palette.borderSubtle}`,
                  }}
                >
                  {draft.code} · {draft.name}
                </span>
                <p className="font-display text-2xl font-extrabold uppercase leading-none">
                  NEW YEAR. NEW SKILL.
                </p>
                <p className="text-xs" style={{ color: draft.palette.textSecondary }}>
                  {draft.description}
                </p>
                <div className="flex gap-2">
                  <span
                    className="px-4 py-2 font-heading text-xs font-bold"
                    style={{
                      backgroundColor: draft.palette.primary,
                      color: draft.palette.primaryForeground,
                      borderRadius: draft.buttonRadius,
                    }}
                  >
                    Explore Courses
                  </span>
                </div>
              </div>
            </div>

            {/* Version History & Rollback */}
            <div className="space-y-2 pt-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-inkSubtle">
                <History className="h-3.5 w-3.5" />
                VERSION HISTORY ({currentVersions.length})
              </span>
              {currentVersions.length === 0 ? (
                <p className="font-mono text-xs text-inkMuted">
                  No published snapshots yet for this theme. Click Publish to create v1.
                </p>
              ) : (
                <div className="max-h-40 space-y-2 overflow-y-auto">
                  {currentVersions.map((ver) => (
                    <div
                      key={ver.id}
                      className="flex items-center justify-between rounded-xl bg-canvas px-3 py-2 text-xs"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      <span className="font-mono text-ink">
                        v{ver.version_num} — {ver.note}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleRollback(ver.id)}
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-accent hover:underline"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Rollback
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassPlate>
        </div>
      </div>
    </AdminControlShell>
  );
}

const FONT_CHOICES = [
  "'Syne', sans-serif",
  "'Clash Display', sans-serif",
  "'Instrument Serif', Georgia, serif",
  "'Playfair Display', Georgia, serif",
  "'Space Grotesk', sans-serif",
  "'Plus Jakarta Sans', system-ui, sans-serif",
  "'Manrope', sans-serif",
  "'Space Mono', monospace",
] as const;

export function AdminAppearanceStudioPage({
  defaultTab = 'typography',
}: {
  defaultTab?: 'typography' | 'motion';
}) {
  const { apiToken } = useAuth();
  const {
    typography,
    motionConfig,
    promoBanner,
    setTypography,
    setMotionConfig,
    setPromoBanner,
    syncFromBackend,
  } = useTheme();
  const [localType, setLocalType] = useState<TypographyPreset>(typography);
  const [localMotion, setLocalMotion] = useState<MotionPresetTokens>(motionConfig);
  const [localBanner, setLocalBanner] = useState(promoBanner);
  const [campaignTitle, setCampaignTitle] = useState('NEW YEAR. NEW SKILL.');
  const [tagline, setTagline] = useState('CREATE. LEARN. MASTER.');
  const [statusMsg, setStatusMsg] = useState('');

  const handleApplyAndPublish = async (e: FormEvent) => {
    e.preventDefault();
    setTypography(localType);
    setMotionConfig(localMotion);
    setPromoBanner(localBanner);

    if (!apiToken) {
      setStatusMsg('Applied live in local session.');
      return;
    }
    try {
      await apiRequest('/api/v1/admin/settings/brand', {
        method: 'PUT',
        token: apiToken,
        body: {
          name: 'THE 2BHK VERSE',
          campaignTitle,
          tagline,
          typography: localType,
          motion: localMotion,
          promoBanner: localBanner,
        },
      });
      setStatusMsg('Published typography, motion, and brand banner across THE 2BHK VERSE.');
      await syncFromBackend();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Publish failed');
    }
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div>
          <TechnicalLabel>
            {defaultTab === 'motion' ? 'MOTION CHOREOGRAPHY STUDIO' : 'TYPOGRAPHY & BRAND STUDIO'}
          </TechnicalLabel>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
            {defaultTab === 'motion' ? 'Motion Studio.' : 'Appearance & Typography.'}
          </h1>
        </div>

        <GlassPlate variant="chamfer" className="p-6">
          <form onSubmit={handleApplyAndPublish} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Display Font</label>
                <select
                  value={localType.displayFont}
                  onChange={(e) =>
                    setLocalType({ ...localType, displayFont: e.target.value })
                  }
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  {FONT_CHOICES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Editorial Italic Font</label>
                <select
                  value={localType.editorialFont}
                  onChange={(e) =>
                    setLocalType({ ...localType, editorialFont: e.target.value })
                  }
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  {FONT_CHOICES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Motion Intensity</label>
                <select
                  value={localMotion.intensity}
                  onChange={(e) =>
                    setLocalMotion({
                      ...localMotion,
                      intensity: e.target.value as MotionPresetTokens['intensity'],
                    })
                  }
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  <option value="full">Full Kinetic (GSAP + 3D + SplitText)</option>
                  <option value="balanced">Balanced Studio</option>
                  <option value="reduced">Reduced Motion Mode</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">
                  Stagger Timing ({localMotion.staggerMs}ms)
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={5}
                  value={localMotion.staggerMs}
                  onChange={(e) =>
                    setLocalMotion({ ...localMotion, staggerMs: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Campaign Title</label>
                <input
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Tagline</label>
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                />
              </div>
            </div>

            <div className="space-y-3 rounded-2xl bg-canvas p-4" style={{ border: '1px solid var(--border-subtle)' }}>
              <label className="flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={localBanner.enabled}
                  onChange={(e) =>
                    setLocalBanner({ ...localBanner, enabled: e.target.checked })
                  }
                />
                <span>Show Top Campaign Announcement Bar</span>
              </label>
              <input
                value={localBanner.text}
                onChange={(e) => setLocalBanner({ ...localBanner, text: e.target.value })}
                className="w-full rounded-xl bg-surface px-3 py-2 text-xs text-ink focus:outline-none"
              />
            </div>

            {statusMsg && (
              <p role="status" className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                <CheckCircle2 className="h-4 w-4" />
                {statusMsg}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <ActionButton
                type="button"
                variant="outline"
                onClick={() => {
                  setLocalType(DEFAULT_TYPOGRAPHY);
                  setLocalMotion(DEFAULT_MOTION);
                  setTypography(DEFAULT_TYPOGRAPHY);
                  setMotionConfig(DEFAULT_MOTION);
                }}
              >
                Reset to Defaults
              </ActionButton>
              <ActionButton type="submit" showArrow>
                Save &amp; Publish Studio Settings
              </ActionButton>
            </div>
          </form>
        </GlassPlate>
      </div>
    </AdminControlShell>
  );
}

export function AdminHomepageBuilderPage() {
  const { apiToken } = useAuth();
  const { homepageSections, setHomepageSections, syncFromBackend } = useTheme();
  const [sections, setSections] = useState<HomepageSectionConfig[]>(homepageSections);
  const [seoTitle, setSeoTitle] = useState('THE 2BHK VERSE — NEW YEAR. NEW SKILL.');
  const [history, setHistory] = useState<
    Array<{ id: string; version: number; note: string; created_at: string }>
  >([]);
  const [notice, setNotice] = useState('');

  const loadPage = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{
        page: {
          seo_meta: { title?: string };
          draft_layout: { sections?: HomepageSectionConfig[] };
        };
        history: typeof history;
      }>('/api/v1/admin/pages/home', { token: apiToken });
      if (res.page.draft_layout?.sections?.length) {
        setSections(res.page.draft_layout.sections);
      }
      if (res.page.seo_meta?.title) {
        setSeoTitle(res.page.seo_meta.title);
      }
      setHistory(res.history);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load page builder draft');
    }
  }, [apiToken]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    setSections(copy);
  };

  const handleSaveDraft = async () => {
    if (!apiToken) return;
    setNotice('');
    try {
      await apiRequest('/api/v1/admin/pages/home/draft', {
        method: 'PUT',
        token: apiToken,
        body: {
          seoMeta: {
            title: seoTitle,
            description: 'Immersive 3D Creative Education Platform.',
          },
          sections,
        },
      });
      setNotice('Homepage draft saved (validated safe schema).');
      await loadPage();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Draft save rejected');
    }
  };

  const handlePublish = async () => {
    if (!apiToken) return;
    setNotice('');
    try {
      await apiRequest('/api/v1/admin/pages/home/draft', {
        method: 'PUT',
        token: apiToken,
        body: { sections },
      });
      const res = await apiRequest<{ publishedVersion: number }>(
        '/api/v1/admin/pages/home/publish',
        { method: 'POST', token: apiToken, body: { note: 'Homepage composition update' } }
      );
      setHomepageSections(sections);
      setNotice(`Homepage published live (Version ${res.publishedVersion}).`);
      await syncFromBackend();
      await loadPage();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Publish failed');
    }
  };

  const handleRollback = async (historyId: string) => {
    if (!apiToken) return;
    const res = await apiRequest<{ restoredVersion: number }>(
      `/api/v1/admin/pages/home/rollback/${historyId}`,
      { method: 'POST', token: apiToken }
    );
    setNotice(`Homepage rolled back to Version ${res.restoredVersion}.`);
    await syncFromBackend();
    await loadPage();
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div>
          <TechnicalLabel>CONTENT STUDIO &amp; COMPOSER</TechnicalLabel>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
            Homepage Builder.
          </h1>
        </div>

        <GlassPlate className="space-y-3 p-5">
          <label htmlFor="hp-seo-title" className="block font-mono text-xs text-inkMuted">
            SEO Meta Title
          </label>
          <input
            id="hp-seo-title"
            type="text"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
            style={{ border: '1px solid var(--border-subtle)' }}
          />
        </GlassPlate>

        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <GlassPlate
              key={sec.key}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <input
                  type="checkbox"
                  checked={sec.enabled}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[idx] = { ...sec, enabled: e.target.checked };
                    setSections(copy);
                  }}
                />
                <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[10px] text-accent">
                  {sec.type}
                </span>
                <input
                  type="text"
                  aria-label={`Section title ${sec.key}`}
                  value={sec.title}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[idx] = { ...sec, title: e.target.value };
                    setSections(copy);
                  }}
                  className="min-w-[200px] flex-1 rounded-lg bg-canvas px-3 py-1.5 text-sm text-ink focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Move section up"
                  onClick={() => move(idx, -1)}
                  className="rounded-lg bg-canvas p-2 text-inkMuted hover:text-ink"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move section down"
                  onClick={() => move(idx, 1)}
                  className="rounded-lg bg-canvas p-2 text-inkMuted hover:text-ink"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </GlassPlate>
          ))}
        </div>

        {notice && (
          <p role="status" className="font-mono text-xs text-accent">
            {notice}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <ActionButton variant="outline" onClick={() => void handleSaveDraft()}>
            Save Draft
          </ActionButton>
          <ActionButton onClick={() => void handlePublish()} showArrow>
            Publish Homepage Live
          </ActionButton>
        </div>

        {history.length > 0 && (
          <GlassPlate className="space-y-2 p-5">
            <span className="font-mono text-[10px] text-inkSubtle">PUBLISHING HISTORY</span>
            {history.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl bg-canvas px-3 py-2 text-xs"
              >
                <span className="font-mono text-ink">
                  v{h.version} — {h.note}
                </span>
                <button
                  type="button"
                  onClick={() => void handleRollback(h.id)}
                  className="font-mono text-[10px] text-accent hover:underline"
                >
                  Rollback
                </button>
              </div>
            ))}
          </GlassPlate>
        )}
      </div>
    </AdminControlShell>
  );
}

export function AdminAssetsPage() {
  const { apiToken } = useAuth();
  const [assets, setAssets] = useState<
    Array<{
      id: string;
      folder: string;
      filename: string;
      mime_type: string;
      byte_size: number;
      sha256_hash: string;
    }>
  >([]);
  const [folder, setFolder] = useState('hero');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const res = await apiRequest<{ assets: typeof assets }>('/api/v1/admin/assets', {
        token: apiToken,
      });
      setAssets(res.assets);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load asset vault');
    }
  }, [apiToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !apiToken) return;
    const fd = new FormData();
    fd.append('folder', folder);
    fd.append('file', file);
    setNotice('');
    try {
      await apiRequest('/api/v1/admin/assets', {
        method: 'POST',
        token: apiToken,
        formData: fd,
      });
      setNotice(`Asset verified & stored: ${file.name}`);
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Asset upload rejected');
    }
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <TechnicalLabel>VALIDATED ASSET VAULT</TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              Asset Library.
            </h1>
          </div>
          <FolderOpen className="h-6 w-6 text-accent" />
        </div>

        <GlassPlate className="flex flex-wrap items-center gap-4 p-5">
          <input
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="Folder (hero, textures, 3d)"
            className="rounded-xl bg-canvas px-3 py-2 text-sm text-ink focus:outline-none"
            style={{ border: '1px solid var(--border-subtle)' }}
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-4 py-2 font-heading text-xs font-bold text-accentFg">
            <Upload className="h-3.5 w-3.5" />
            Upload Validated Asset
            <input type="file" onChange={handleUpload} className="sr-only" />
          </label>
          {notice && <span className="font-mono text-xs text-accent">{notice}</span>}
        </GlassPlate>

        <div className="space-y-2">
          {assets.map((a) => (
            <GlassPlate
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 font-mono text-xs"
            >
              <span className="text-ink">
                [{a.folder}] {a.filename}
              </span>
              <span className="text-inkSubtle">
                {(a.byte_size / 1024).toFixed(1)} KB · sha256:{a.sha256_hash.slice(0, 12)}
              </span>
            </GlassPlate>
          ))}
        </div>
      </div>
    </AdminControlShell>
  );
}
