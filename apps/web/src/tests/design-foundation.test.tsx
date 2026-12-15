import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../app/App';

describe('THE 2BHK VERSE — Phase 1 Design Foundation', () => {
  it('renders official branding and never uses EDITVERSE', () => {
    render(<App />);
    expect(screen.getAllByText(/THE 2BHK VERSE/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/NEW YEAR\./i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/EDITVERSE/i)).not.toBeInTheDocument();
  });

  it('switches across all four official themes and updates CSS variables', () => {
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('electric_purple');

    fireEvent.click(screen.getByRole('button', { name: /Cyber Blue \+ Black/i }));
    expect(document.documentElement.dataset.theme).toBe('cyber_blue');
    expect(document.documentElement.style.getPropertyValue('--accent-primary')).toBe('#00D2FF');

    fireEvent.click(screen.getByRole('button', { name: /Chartreuse \+ Black/i }));
    expect(document.documentElement.dataset.theme).toBe('chartreuse');
    expect(document.documentElement.style.getPropertyValue('--accent-primary')).toBe('#D9FF00');

    fireEvent.click(screen.getByRole('button', { name: /Orange \+ Black/i }));
    expect(document.documentElement.dataset.theme).toBe('orange');
    expect(document.documentElement.style.getPropertyValue('--accent-primary')).toBe('#FF6B00');
  });

  it('opens MegaMenu and global search overlay with live software track filtering', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Learn/i }));
    expect(screen.getByRole('region', { name: /Learn menu/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open global search/i }));
    const dialog = screen.getByRole('dialog', { name: /Search THE 2BHK VERSE/i });
    const input = within(dialog).getByPlaceholderText(/Search software tracks/i);
    fireEvent.change(input, { target: { value: 'Blender' } });
    expect(within(dialog).getByRole('link', { name: /Blender/i })).toBeInTheDocument();
    expect(within(dialog).queryByRole('link', { name: /CapCut/i })).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/Platform Destinations/i)).not.toBeInTheDocument();
  });

  it('renders all 8 required software tracks', () => {
    render(<App />);
    const expected = [
      'Adobe Premiere Pro',
      'Adobe After Effects',
      'Adobe Photoshop',
      'Adobe Illustrator',
      'DaVinci Resolve',
      'Adobe Audition',
      'Blender',
      'CapCut',
    ];
    for (const name of expected) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
  });
});
