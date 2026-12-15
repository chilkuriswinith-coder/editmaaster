import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { SceneErrorBoundary } from '../scenes/Lazy3DStage';
import { HeroTimelineRig } from '../scenes/hero/HeroTimelineRig';
import { SoftwareOrbitalSculpture } from '../scenes/courses/SoftwareOrbitalSculpture';
import { MemoryRouter } from 'react-router-dom';

describe('THE 2BHK VERSE — Phase 3 3D Environment & Fallbacks', () => {
  it('renders 2D fallback cleanly when WebGL is unavailable and lets Hero controls toggle state', () => {
    render(
      <ThemeProvider>
        <HeroTimelineRig />
      </ThemeProvider>
    );

    expect(screen.getByText(/2D FALLBACK/i)).toBeInTheDocument();
    const wireBtn = screen.getByRole('button', { name: /Wireframe/i });
    fireEvent.click(wireBtn);
    expect(screen.getByRole('button', { name: /Wireframe ON/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    const spinBtn = screen.getByRole('button', { name: /Boost Spin/i });
    fireEvent.click(spinBtn);
    expect(screen.getByRole('button', { name: /2.2x Scrub/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('catches WebGL component errors via SceneErrorBoundary and shows fallback visual', () => {
    const Thrower = () => {
      throw new Error('Simulated WebGL failure');
    };
    const originalError = console.error;
    console.error = () => {};

    render(
      <SceneErrorBoundary fallback={<div>Graceful 2D Backup</div>}>
        <Thrower />
      </SceneErrorBoundary>
    );

    console.error = originalError;
    expect(screen.getByText('Graceful 2D Backup')).toBeInTheDocument();
  });

  it('allows switching active software nodes in the 3D Software Orbital inspector', () => {
    render(
      <ThemeProvider>
        <MemoryRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <SoftwareOrbitalSculpture />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByText(/ORBITAL NODE \/\/ Non-Linear Editing/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^DR$/i }));
    expect(screen.getByText(/ORBITAL NODE \/\/ Color Grading & Fusion/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open/i })).toHaveAttribute(
      'href',
      '/software/davinci-resolve'
    );
  });
});
