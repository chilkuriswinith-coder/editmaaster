import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)'],
        editorial: ['var(--font-editorial)'],
        heading: ['var(--font-heading)'],
        body: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        elevated: 'var(--bg-elevated)',
        surface: 'var(--bg-surface)',
        hoverSurface: 'var(--bg-hover)',
        accent: 'var(--accent-primary)',
        accentHover: 'var(--accent-primary-hover)',
        accentFg: 'var(--accent-primary-fg)',
        accentSecondary: 'var(--accent-secondary)',
        ink: 'var(--text-primary)',
        inkMuted: 'var(--text-secondary)',
        inkSubtle: 'var(--text-muted)',
      },
      borderRadius: {
        btn: 'var(--radius-button)',
        card: 'var(--radius-card)',
      },
    },
  },
  plugins: [],
};

export default config;
