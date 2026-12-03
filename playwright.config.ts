import { defineConfig, devices } from '@playwright/test';

// E2E tests run against the local dev servers. `pnpm dev` starts both the
// web app (http://localhost:3010) and the Worker API (http://localhost:8787);
// the web dev server proxies /api to the Worker. Run `pnpm build` once first
// if the API refuses to start: wrangler needs apps/web/dist to exist.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Specs share one demo child record on the API server and set its
  // reasoning settings / animation speed per spec, so parallel workers
  // race each other (adventure-mission enables missions that
  // projectile-impact disables). Run serially everywhere, as CI already did.
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3010',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3010',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
