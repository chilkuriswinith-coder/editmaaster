import { z } from 'zod';

const hexColorRegex = /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/;
const cssColorRegex =
  /^(#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*(0|1|0?\.\d+))?\s*\))$/;

export const ThemeIdSchema = z.enum([
  'electric_purple',
  'cyber_blue',
  'chartreuse',
  'orange',
]);

export const HexColorSchema = z.string().regex(hexColorRegex, 'Invalid hex color');
export const CssColorSchema = z.string().regex(cssColorRegex, 'Invalid hex or rgba color');

export const ThemePaletteSchema = z.object({
  canvas: HexColorSchema,
  canvasElevated: HexColorSchema,
  surface: HexColorSchema,
  surfaceGlass: CssColorSchema,
  surfaceHover: HexColorSchema,
  borderSubtle: CssColorSchema,
  borderStrong: CssColorSchema,
  primary: HexColorSchema,
  primaryHover: HexColorSchema,
  primaryForeground: HexColorSchema,
  secondary: HexColorSchema,
  secondaryForeground: HexColorSchema,
  textPrimary: HexColorSchema,
  textSecondary: HexColorSchema,
  textMuted: HexColorSchema,
  glowPrimary: CssColorSchema,
  glowSecondary: CssColorSchema,
  gridLine: CssColorSchema,
  meshTop: CssColorSchema,
  meshBottom: CssColorSchema,
});

export const Theme3DMaterialSchema = z.object({
  metalness: z.number().min(0).max(1),
  roughness: z.number().min(0).max(1),
  emissiveIntensity: z.number().min(0).max(3),
  rimLightHex: HexColorSchema,
  ambientHex: HexColorSchema,
  fogHex: HexColorSchema,
  fogDensity: z.number().min(0).max(0.25),
});

export const AllowedFontSlugSchema = z.enum([
  "'Syne', sans-serif",
  "'Clash Display', sans-serif",
  "'Instrument Serif', Georgia, serif",
  "'Playfair Display', Georgia, serif",
  "'Space Grotesk', sans-serif",
  "'Plus Jakarta Sans', system-ui, sans-serif",
  "'Manrope', sans-serif",
  "'Space Mono', monospace",
]);

export const TypographyPresetSchema = z.object({
  displayFont: AllowedFontSlugSchema,
  editorialFont: AllowedFontSlugSchema,
  headingFont: AllowedFontSlugSchema,
  bodyFont: AllowedFontSlugSchema,
  monoFont: AllowedFontSlugSchema,
  displayTracking: z.string().regex(/^-?\d+(\.\d+)?em$/),
  headingTracking: z.string().regex(/^-?\d+(\.\d+)?em$/),
  bodyLineHeight: z.string().regex(/^\d+(\.\d+)?$/),
});

export const ThemeDefinitionSchema = z.object({
  id: ThemeIdSchema,
  code: z.string().min(3).max(20),
  name: z.string().min(3).max(60),
  mood: z.string().min(3).max(120),
  description: z.string().min(10).max(320),
  palette: ThemePaletteSchema,
  material3d: Theme3DMaterialSchema,
  buttonRadius: z.string().regex(/^\d+(px|rem)$/),
  cardRadius: z.string().regex(/^\d+(px|rem)$/),
});

export const ALLOWED_ASSIGNMENT_EXTENSIONS = [
  '.mp4',
  '.mov',
  '.aep',
  '.prproj',
  '.drp',
  '.blend',
  '.psd',
  '.ai',
  '.zip',
] as const;

export const MAX_ASSIGNMENT_FILE_BYTES = 250 * 1024 * 1024; // 250 MB

export const PortfolioUrlSchema = z
  .string()
  .trim()
  .url('Enter a valid URL starting with https:// or http://')
  .refine(
    (val) => val.startsWith('https://') || val.startsWith('http://'),
    'Only http:// and https:// links are allowed'
  );

export const AssignmentCreationSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(140),
  courseSlug: z.string().trim().min(2),
  software: z.string().trim().min(2).max(80),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  dueAtIso: z.string().min(8),
  maxScore: z.number().int().min(10).max(1000),
  instructions: z.string().trim().min(20, 'Provide clear instructions (20+ chars)'),
});

export function validateAssignmentUploadMeta(file: {
  name: string;
  size: number;
  type?: string;
}): { ok: true } | { ok: false; error: string } {
  const lower = file.name.trim().toLowerCase();
  const hasAllowedExt = ALLOWED_ASSIGNMENT_EXTENSIONS.some((ext) =>
    lower.endsWith(ext)
  );
  if (!hasAllowedExt) {
    return {
      ok: false,
      error: `Unsupported file type. Allowed extensions: ${ALLOWED_ASSIGNMENT_EXTENSIONS.join(', ')}`,
    };
  }
  if (file.size <= 0) {
    return { ok: false, error: 'Uploaded file cannot be empty.' };
  }
  if (file.size > MAX_ASSIGNMENT_FILE_BYTES) {
    return {
      ok: false,
      error: 'File exceeds the 250 MB upload limit. Upload a compressed project or submit an external link.',
    };
  }
  return { ok: true };
}

export const GIVEAWAY_CATEGORIES = [
  'Editing Presets',
  'LUT Packs',
  'Transition Packs',
  'Motion Graphics Templates',
  'Stock Footage Bundles',
  'Creative Mentorship',
  'Merchandise',
] as const;

export const GiveawayEntrySchema = z.object({
  giveawayId: z.string().min(2),
  acceptedRules: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the official giveaway rules and eligibility criteria.' }),
  }),
  confirmRegionEligibility: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm your eligibility before registering.' }),
  }),
});

export const ChallengeSubmissionSchema = z.object({
  challengeId: z.string().min(2),
  title: z.string().trim().min(4, 'Submission title must be at least 4 characters').max(120),
  mediaUrl: PortfolioUrlSchema,
  softwareUsed: z.array(z.string().min(1)).min(1, 'Select at least one software tool used'),
  notes: z.string().trim().max(500).optional(),
});

export const ContentReportSchema = z.object({
  targetId: z.string().min(2),
  reason: z.enum(['Plagiarism / Uncredited Asset', 'Spam / Self-Promo', 'Inappropriate Content', 'Harassment']),
  details: z.string().trim().min(8, 'Provide at least 8 characters describing the report'),
});

export const LoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const RegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name').max(80),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be 3+ characters')
      .max(30)
      .regex(/^[a-z0-9._]+$/, 'Lowercase letters, numbers, dots and underscores only'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const PasswordRecoverySchema = z.object({
  email: z.string().trim().email('Enter a valid account email'),
});



