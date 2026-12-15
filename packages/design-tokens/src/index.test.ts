import { describe, expect, it } from 'vitest';
import { ThemeDefinitionSchema, TypographyPresetSchema } from '@2bhk/schemas';
import {
  buildCssVariables,
  DEFAULT_THEME_ID,
  DEFAULT_TYPOGRAPHY,
  THEME_ORDER,
  THEME_REGISTRY,
} from './index';

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '').slice(0, 6);
  const rgb = [0, 2, 4].map((offset) => {
    const channel = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('THE 2BHK VERSE Design Tokens', () => {
  it('defaults to Electric Purple + Black', () => {
    expect(DEFAULT_THEME_ID).toBe('electric_purple');
    expect(THEME_ORDER).toEqual([
      'electric_purple',
      'cyber_blue',
      'chartreuse',
      'orange',
    ]);
  });

  it('validates all four theme definitions against strict Zod schemas', () => {
    for (const id of THEME_ORDER) {
      const parsed = ThemeDefinitionSchema.safeParse(THEME_REGISTRY[id]);
      expect(parsed.success, `Schema failed for ${id}`).toBe(true);
    }
    expect(TypographyPresetSchema.safeParse(DEFAULT_TYPOGRAPHY).success).toBe(true);
  });

  it('guarantees WCAG AA+ text and button contrast across all four themes', () => {
    for (const id of THEME_ORDER) {
      const { palette } = THEME_REGISTRY[id];
      const bodyContrast = contrastRatio(palette.textPrimary, palette.canvas);
      const ctaContrast = contrastRatio(palette.primary, palette.primaryForeground);
      expect(bodyContrast, `${id} body contrast`).toBeGreaterThanOrEqual(7.0);
      expect(ctaContrast, `${id} primary CTA contrast`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('generates expected CSS variable keys', () => {
    const vars = buildCssVariables(THEME_REGISTRY.chartreuse);
    expect(vars['--accent-primary']).toBe('#D9FF00');
    expect(vars['--bg-canvas']).toBe('#050604');
    expect(vars['--font-display']).toContain('Syne');
  });
});
