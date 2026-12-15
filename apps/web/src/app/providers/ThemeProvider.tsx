import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ThemeId } from '@2bhk/shared';
import {
  buildCssVariables,
  DEFAULT_MOTION,
  DEFAULT_THEME_ID,
  DEFAULT_TYPOGRAPHY,
  THEME_ORDER,
  THEME_REGISTRY,
  type MotionPresetTokens,
  type ThemeDefinition,
  type TypographyPreset,
} from '@2bhk/design-tokens';
import { apiRequest } from '../../services/apiClient';

const STORAGE_KEY = '2bhk_verse_theme_preview';

export interface HomepageSectionConfig {
  key: string;
  type: string;
  variant: string;
  enabled: boolean;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface PromoBannerConfig {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  ctaHref: string;
}

const DEFAULT_HOME_SECTIONS: HomepageSectionConfig[] = [
  { key: 'hero', type: 'hero_3d', variant: 'asymmetric_split', enabled: true, title: 'New Year. New Skill.' },
  { key: 'motion_reels', type: 'reel_strip', variant: 'horizontal_4up', enabled: true, title: 'Studio Motion Reels' },
  { key: 'trending_courses', type: 'course_showcase', variant: 'editorial_magazine', enabled: true, title: 'Trending Creative Courses' },
  { key: 'software_orbital', type: 'software_constellation', variant: 'orbital_3d', enabled: true, title: 'Eight Creative Ecosystems' },
  { key: 'sticky_pipeline', type: 'sticky_story', variant: 'scroll_frustum', enabled: true, title: 'Post-Production Pipeline' },
  { key: 'membership_tiers', type: 'pricing_tiers', variant: 'chamfer_triptych', enabled: true, title: 'Choose Your Studio Access' },
];

const DEFAULT_PROMO: PromoBannerConfig = {
  enabled: true,
  text: 'NEW YEAR. NEW SKILL. — Priority Cohort Access with code NEWYEAR15',
  ctaLabel: 'Explore',
  ctaHref: '/explore',
};

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeDefinition;
  themes: readonly ThemeDefinition[];
  typography: TypographyPreset;
  motionConfig: MotionPresetTokens;
  promoBanner: PromoBannerConfig;
  homepageSections: HomepageSectionConfig[];
  prefersReducedMotion: boolean;
  syncedFromApi: boolean;
  setThemeId: (id: ThemeId) => void;
  applyThemeOverride: (id: ThemeId, customTheme: ThemeDefinition) => void;
  setTypography: (next: Partial<TypographyPreset>) => void;
  resetTypography: () => void;
  setMotionConfig: (next: Partial<MotionPresetTokens>) => void;
  setPromoBanner: (next: PromoBannerConfig) => void;
  setHomepageSections: (sections: HomepageSectionConfig[]) => void;
  syncFromBackend: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidThemeId(value: string | null): value is ThemeId {
  return value !== null && value in THEME_REGISTRY;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return isValidThemeId(saved) ? saved : DEFAULT_THEME_ID;
    } catch {
      return DEFAULT_THEME_ID;
    }
  });

  const [themeOverrides, setThemeOverrides] = useState<
    Partial<Record<ThemeId, ThemeDefinition>>
  >({});
  const [typography, setTypographyState] = useState<TypographyPreset>(DEFAULT_TYPOGRAPHY);
  const [motionConfig, setMotionConfigState] = useState<MotionPresetTokens>(DEFAULT_MOTION);
  const [promoBanner, setPromoBannerState] = useState<PromoBannerConfig>(DEFAULT_PROMO);
  const [homepageSections, setHomepageSectionsState] =
    useState<HomepageSectionConfig[]>(DEFAULT_HOME_SECTIONS);
  const [syncedFromApi, setSyncedFromApi] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const syncFromBackend = useCallback(async () => {
    if (import.meta.env.MODE === 'test') return;
    try {
      const data = await apiRequest<{
        activeTheme?: { slug: string; published_tokens?: ThemeDefinition } | null;
        settings?: {
          brand_identity?: {
            typography?: TypographyPreset;
            motion?: MotionPresetTokens;
            promoBanner?: PromoBannerConfig;
          };
        };
        home?: { published_layout?: { sections?: HomepageSectionConfig[] } } | null;
      }>('/api/v1/site/bootstrap', { timeoutMs: 1800 });

      if (data.activeTheme && isValidThemeId(data.activeTheme.slug)) {
        const slug = data.activeTheme.slug;
        setThemeIdState(slug);
        if (data.activeTheme.published_tokens) {
          setThemeOverrides((prev) => ({
            ...prev,
            [slug]: data.activeTheme!.published_tokens!,
          }));
        }
      }
      const brand = data.settings?.brand_identity;
      if (brand?.typography) setTypographyState(brand.typography);
      if (brand?.motion) setMotionConfigState(brand.motion);
      if (brand?.promoBanner) setPromoBannerState(brand.promoBanner);
      if (data.home?.published_layout?.sections?.length) {
        setHomepageSectionsState(data.home.published_layout.sections);
      }
      setSyncedFromApi(true);
    } catch {
      // Static local defaults remain seamless when running standalone frontend preview
    }
  }, []);

  useEffect(() => {
    void syncFromBackend();
  }, [syncFromBackend]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  const theme = themeOverrides[themeId] ?? THEME_REGISTRY[themeId];

  useEffect(() => {
    const vars = buildCssVariables(theme, typography);
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.palette.canvas);
    }
  }, [theme, typography]);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const applyThemeOverride = useCallback((id: ThemeId, customTheme: ThemeDefinition) => {
    setThemeOverrides((prev) => ({ ...prev, [id]: customTheme }));
    setThemeIdState(id);
  }, []);

  const setTypography = useCallback((next: Partial<TypographyPreset>) => {
    setTypographyState((prev) => ({ ...prev, ...next }));
  }, []);

  const resetTypography = useCallback(() => {
    setTypographyState(DEFAULT_TYPOGRAPHY);
  }, []);

  const setMotionConfig = useCallback((next: Partial<MotionPresetTokens>) => {
    setMotionConfigState((prev) => ({ ...prev, ...next }));
  }, []);

  const themes = useMemo(
    () => THEME_ORDER.map((id) => themeOverrides[id] ?? THEME_REGISTRY[id]),
    [themeOverrides]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      theme,
      themes,
      typography,
      motionConfig,
      promoBanner,
      homepageSections,
      prefersReducedMotion: prefersReducedMotion || motionConfig.intensity === 'reduced',
      syncedFromApi,
      setThemeId,
      applyThemeOverride,
      setTypography,
      resetTypography,
      setMotionConfig,
      setPromoBanner: setPromoBannerState,
      setHomepageSections: setHomepageSectionsState,
      syncFromBackend,
    }),
    [
      themeId,
      theme,
      themes,
      typography,
      motionConfig,
      promoBanner,
      homepageSections,
      prefersReducedMotion,
      syncedFromApi,
      setThemeId,
      applyThemeOverride,
      setTypography,
      resetTypography,
      setMotionConfig,
      syncFromBackend,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
