import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { THEME_REGISTRY } from '@2bhk/design-tokens';
import { detectGraphicsCapability } from '../scenes/webglSupport';
import { ASSET_BUDGETS, buildThreeMaterialPreset } from '../scenes/assetPipeline';
import { App } from '../app/App';

describe('THE 2BHK VERSE — Phase 2 Motion & 3D Asset Pipeline', () => {
  it('forces fallback GPU tier and zero particles when reduced motion is enabled', () => {
    const report = detectGraphicsCapability(true);
    expect(report.webglSupported).toBe(false);
    expect(report.tier).toBe('fallback');
    expect(report.maxParticles).toBe(0);
    expect(ASSET_BUDGETS[report.tier].enablePostBloom).toBe(false);
  });

  it('builds distinct Three.js material tokens for all four themes', () => {
    const purple = buildThreeMaterialPreset(THEME_REGISTRY.electric_purple);
    const blue = buildThreeMaterialPreset(THEME_REGISTRY.cyber_blue);
    const chartreuse = buildThreeMaterialPreset(THEME_REGISTRY.chartreuse);
    const orange = buildThreeMaterialPreset(THEME_REGISTRY.orange);

    expect(purple.rimLightColor).toBe('#A855F7');
    expect(blue.rimLightColor).toBe('#00D2FF');
    expect(chartreuse.rimLightColor).toBe('#D9FF00');
    expect(orange.rimLightColor).toBe('#FF6B00');
  });

  it('renders sticky editorial workflow chapters and 4-card motion reel strip with timeline toggle', () => {
    render(<App />);
    expect(screen.getByText(/Built Like A Real/i)).toBeInTheDocument();
    expect(screen.getByText(/Modular Cinema Workflows/i)).toBeInTheDocument();
    expect(screen.getByText(/Real Raw Footage Briefs/i)).toBeInTheDocument();
    expect(screen.getByText(/Authorized AI Co-Pilot/i)).toBeInTheDocument();

    const toggle = screen.getByRole('button', { name: /Pause Drift/i });
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: /Play Timeline Drift/i })).toBeInTheDocument();
  });
});
