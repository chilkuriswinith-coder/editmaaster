import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1440, height: 900 },
  },
  webServer: [
    {
      command: 'node ../api/dist/server.js',
      url: 'http://localhost:4000/health',
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        NODE_ENV: 'development',
        PORT: '4000',
        DATABASE_URL: 'memory://e2e-suite',
        CORS_ORIGIN: 'http://localhost:5173',
        OWNER_BOOTSTRAP_EMAIL: 'owner@the2bhkverse.com',
        OWNER_BOOTSTRAP_TOKEN: 'E2EOwnerVault#2026',
      },
    },
    {
      command: 'npx vite --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
