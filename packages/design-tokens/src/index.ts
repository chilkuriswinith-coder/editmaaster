import type { ThemeId } from '@2bhk/shared';

export interface ThemePaletteTokens {
  canvas: string;
  canvasElevated: string;
  surface: string;
  surfaceGlass: string;
  surfaceHover: string;
  borderSubtle: string;
  borderStrong: string;
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  glowPrimary: string;
  glowSecondary: string;
  gridLine: string;
  meshTop: string;
  meshBottom: string;
}

export interface Theme3DMaterialTokens {
  metalness: number;
  roughness: number;
  emissiveIntensity: number;
  rimLightHex: string;
  ambientHex: string;
  fogHex: string;
  fogDensity: number;
}

export interface ThemeDefinition {
  id: ThemeId;
  code: string;
  name: string;
  mood: string;
  description: string;
  palette: ThemePaletteTokens;
  material3d: Theme3DMaterialTokens;
  buttonRadius: string;
  cardRadius: string;
}

export const THEME_REGISTRY: Record<ThemeId, ThemeDefinition> = {
  electric_purple: {
    id: 'electric_purple',
    code: 'THEME 01',
    name: 'Electric Purple + Black',
    mood: 'Experimental, Futuristic, Artistic & Premium',
    description:
      'Deep obsidian void charged with electric violet rim lights, iridescent glass planes, and chrome-purple reflections.',
    palette: {
      canvas: '#050508',
      canvasElevated: '#090710',
      surface: '#0F0B1A',
      surfaceGlass: 'rgba(15, 11, 26, 0.72)',
      surfaceHover: '#171128',
      borderSubtle: 'rgba(168, 85, 247, 0.18)',
      borderStrong: 'rgba(168, 85, 247, 0.55)',
      primary: '#A855F7',
      primaryHover: '#C084FC',
      primaryForeground: '#050508',
      secondary: '#38BDF8',
      secondaryForeground: '#050508',
      textPrimary: '#F7F5FF',
      textSecondary: '#C8BFE6',
      textMuted: '#8B80AD',
      glowPrimary: 'rgba(168, 85, 247, 0.42)',
      glowSecondary: 'rgba(56, 189, 248, 0.28)',
      gridLine: 'rgba(168, 85, 247, 0.08)',
      meshTop: 'rgba(147, 51, 234, 0.22)',
      meshBottom: 'rgba(56, 189, 248, 0.10)',
    },
    material3d: {
      metalness: 0.88,
      roughness: 0.16,
      emissiveIntensity: 0.85,
      rimLightHex: '#A855F7',
      ambientHex: '#2E1065',
      fogHex: '#050508',
      fogDensity: 0.045,
    },
    buttonRadius: '9999px',
    cardRadius: '18px',
  },
  cyber_blue: {
    id: 'cyber_blue',
    code: 'THEME 02',
    name: 'Cyber Blue + Black',
    mood: 'Technological, Precision & Intelligent',
    description:
      'Surgical navy-black grid calibrated with electric cyan lasers, cool cobalt chrome, and high-precision telemetry lines.',
    palette: {
      canvas: '#03060C',
      canvasElevated: '#060C18',
      surface: '#0A1324',
      surfaceGlass: 'rgba(10, 19, 36, 0.74)',
      surfaceHover: '#101D36',
      borderSubtle: 'rgba(0, 210, 255, 0.18)',
      borderStrong: 'rgba(0, 210, 255, 0.55)',
      primary: '#00D2FF',
      primaryHover: '#5CE1FF',
      primaryForeground: '#03060C',
      secondary: '#3B82F6',
      secondaryForeground: '#F8FAFC',
      textPrimary: '#EFF8FF',
      textSecondary: '#B5D2EB',
      textMuted: '#6F8EAD',
      glowPrimary: 'rgba(0, 210, 255, 0.36)',
      glowSecondary: 'rgba(59, 130, 246, 0.28)',
      gridLine: 'rgba(0, 210, 255, 0.09)',
      meshTop: 'rgba(0, 210, 255, 0.18)',
      meshBottom: 'rgba(37, 99, 235, 0.14)',
    },
    material3d: {
      metalness: 0.92,
      roughness: 0.12,
      emissiveIntensity: 0.78,
      rimLightHex: '#00D2FF',
      ambientHex: '#082F49',
      fogHex: '#03060C',
      fogDensity: 0.04,
    },
    buttonRadius: '10px',
    cardRadius: '12px',
  },
  chartreuse: {
    id: 'chartreuse',
    code: 'THEME 03',
    name: 'Chartreuse + Black',
    mood: 'Bold, Unconventional, High-Voltage Editorial',
    description:
      'Pure pitch-black backdrop razor-cut by acid chartreuse highlights, aggressive editorial contrast, and kinetic motion cues.',
    palette: {
      canvas: '#050604',
      canvasElevated: '#0A0D07',
      surface: '#11150B',
      surfaceGlass: 'rgba(17, 21, 11, 0.76)',
      surfaceHover: '#191F10',
      borderSubtle: 'rgba(217, 255, 0, 0.20)',
      borderStrong: 'rgba(217, 255, 0, 0.65)',
      primary: '#D9FF00',
      primaryHover: '#E8FF59',
      primaryForeground: '#050604',
      secondary: '#A3E635',
      secondaryForeground: '#050604',
      textPrimary: '#FAFFF0',
      textSecondary: '#CDD6B8',
      textMuted: '#899374',
      glowPrimary: 'rgba(217, 255, 0, 0.34)',
      glowSecondary: 'rgba(163, 230, 53, 0.22)',
      gridLine: 'rgba(217, 255, 0, 0.075)',
      meshTop: 'rgba(217, 255, 0, 0.14)',
      meshBottom: 'rgba(132, 204, 22, 0.10)',
    },
    material3d: {
      metalness: 0.76,
      roughness: 0.22,
      emissiveIntensity: 0.9,
      rimLightHex: '#D9FF00',
      ambientHex: '#1A2E05',
      fogHex: '#050604',
      fogDensity: 0.05,
    },
    buttonRadius: '9999px',
    cardRadius: '14px',
  },
  orange: {
    id: 'orange',
    code: 'THEME 04',
    name: 'Orange + Black',
    mood: 'Cinematic, Warm, Expressive & Studio-Grade',
    description:
      'Soot-black cinema stage illuminated by warm tungsten amber gradients, copper metallics, and anamorphic rim light.',
    palette: {
      canvas: '#080503',
      canvasElevated: '#100A06',
      surface: '#170F0A',
      surfaceGlass: 'rgba(23, 15, 10, 0.74)',
      surfaceHover: '#22160E',
      borderSubtle: 'rgba(255, 107, 0, 0.20)',
      borderStrong: 'rgba(255, 107, 0, 0.60)',
      primary: '#FF6B00',
      primaryHover: '#FF8A33',
      primaryForeground: '#080503',
      secondary: '#FBBF24',
      secondaryForeground: '#080503',
      textPrimary: '#FFF8F2',
      textSecondary: '#DFC7B6',
      textMuted: '#9E8270',
      glowPrimary: 'rgba(255, 107, 0, 0.40)',
      glowSecondary: 'rgba(251, 191, 36, 0.24)',
      gridLine: 'rgba(255, 107, 0, 0.08)',
      meshTop: 'rgba(255, 107, 0, 0.20)',
      meshBottom: 'rgba(245, 158, 11, 0.12)',
    },
    material3d: {
      metalness: 0.85,
      roughness: 0.18,
      emissiveIntensity: 0.82,
      rimLightHex: '#FF6B00',
      ambientHex: '#431407',
      fogHex: '#080503',
      fogDensity: 0.042,
    },
    buttonRadius: '12px',
    cardRadius: '20px',
  },
};

export const DEFAULT_THEME_ID: ThemeId = 'electric_purple';

export const THEME_ORDER: readonly ThemeId[] = [
  'electric_purple',
  'cyber_blue',
  'chartreuse',
  'orange',
] as const;

export interface TypographyPreset {
  displayFont: string;
  editorialFont: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  displayTracking: string;
  headingTracking: string;
  bodyLineHeight: string;
}

export const DEFAULT_TYPOGRAPHY: TypographyPreset = {
  displayFont: "'Syne', sans-serif",
  editorialFont: "'Instrument Serif', Georgia, serif",
  headingFont: "'Space Grotesk', sans-serif",
  bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
  monoFont: "'Space Mono', monospace",
  displayTracking: '-0.04em',
  headingTracking: '-0.025em',
  bodyLineHeight: '1.65',
};

export interface MotionPresetTokens {
  intensity: 'full' | 'balanced' | 'reduced';
  easeSnappy: [number, number, number, number];
  easeEditorial: [number, number, number, number];
  durationFastMs: number;
  durationBaseMs: number;
  durationSlowMs: number;
  staggerMs: number;
}

export const DEFAULT_MOTION: MotionPresetTokens = {
  intensity: 'full',
  easeSnappy: [0.16, 1, 0.3, 1],
  easeEditorial: [0.22, 1, 0.36, 1],
  durationFastMs: 180,
  durationBaseMs: 420,
  durationSlowMs: 780,
  staggerMs: 55,
};

/**
 * Generates a flat CSS variable map for applying any theme + typography preset to document.documentElement.
 */
export function buildCssVariables(
  theme: ThemeDefinition,
  typography: TypographyPreset = DEFAULT_TYPOGRAPHY
): Record<string, string> {
  const { palette, material3d } = theme;
  return {
    '--bg-canvas': palette.canvas,
    '--bg-elevated': palette.canvasElevated,
    '--bg-surface': palette.surface,
    '--bg-glass': palette.surfaceGlass,
    '--bg-hover': palette.surfaceHover,
    '--border-subtle': palette.borderSubtle,
    '--border-strong': palette.borderStrong,
    '--accent-primary': palette.primary,
    '--accent-primary-hover': palette.primaryHover,
    '--accent-primary-fg': palette.primaryForeground,
    '--accent-secondary': palette.secondary,
    '--accent-secondary-fg': palette.secondaryForeground,
    '--text-primary': palette.textPrimary,
    '--text-secondary': palette.textSecondary,
    '--text-muted': palette.textMuted,
    '--glow-primary': palette.glowPrimary,
    '--glow-secondary': palette.glowSecondary,
    '--grid-line': palette.gridLine,
    '--mesh-top': palette.meshTop,
    '--mesh-bottom': palette.meshBottom,
    '--radius-button': theme.buttonRadius,
    '--radius-card': theme.cardRadius,
    '--3d-rim-hex': material3d.rimLightHex,
    '--font-display': typography.displayFont,
    '--font-editorial': typography.editorialFont,
    '--font-heading': typography.headingFont,
    '--font-body': typography.bodyFont,
    '--font-mono': typography.monoFont,
    '--tracking-display': typography.displayTracking,
    '--tracking-heading': typography.headingTracking,
    '--leading-body': typography.bodyLineHeight,
  };
}
