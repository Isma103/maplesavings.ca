import { defineConfig, devices } from '@playwright/test';

declare const process: { env: Record<string, string | undefined> };

// Journeys + axe accessibility against the production build (`npm run e2e` builds first).
// E2E_PORT lets two checkouts run their suites side by side without sharing a server.
const PORT = Number(process.env.E2E_PORT ?? 4330);
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  // A fixed locale and time zone, so the planner's starting province is the same on every machine.
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'retain-on-failure', locale: 'en-CA', timezoneId: 'America/Toronto' },
  webServer: { command: `node scripts/serve-dist.mjs ${PORT}`, url: `http://127.0.0.1:${PORT}/`, reuseExistingServer: !process.env.CI, timeout: 60_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    // iPhone Safari's engine. It lays some things out differently from Chromium (the phone menu was
    // invisible there while every Chromium test passed), so the tests tagged @webkit also run in it.
    { name: 'iphone', use: { ...devices['iPhone 13'] }, grep: /@webkit/ },
  ],
});
