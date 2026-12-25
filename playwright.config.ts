import { defineConfig, devices } from '@playwright/test';

/**
 * Two ways to run the same suite:
 * - default: `next dev` with test mode on (`npm run test:e2e`);
 * - `BASE=static`: the static export served from `out/` (`npm run test:e2e:static`). That export must be
 *   built with test mode ON (`npm run build:test`) so the `window.__fl` bridge and the `data-testid="correct"`
 *   markers exist. A production deploy build is never made with it: it is built separately with `npm run build`.
 */
const STATIC = process.env.BASE === 'static';
// Not 4173: that is Vite's default, which the owner's other apps hold while they run. E2E_PORT overrides.
const PORT = Number(process.env.E2E_PORT) || (STATIC ? 4391 : 3123);
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  fullyParallel: true,
  // `next dev` compiles routes on first request; many parallel browsers at a cold start time out.
  // Three for the static run: with six or more browsers, page loads on the owner's PC hang for 30 s at a time.
  workers: process.env.CI ? 2 : STATIC ? 3 : 4,
  // The owner's PC freezes every program for 10 to 20 seconds now and then (measured on 25 December 2026: a
  // process that only watched the clock stood still too), so the static run waits longer than such a pause.
  expect: { timeout: STATIC ? 40_000 : 10_000 },
  // The static run follows the dev run in `check:full`; under that load a first page load once took
  // over the whole 30 s test budget. There each navigation gets its own 40 s and a test 120 s.
  ...(STATIC ? { timeout: 120_000 } : {}),
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // In CI the HTML report (with traces) is what gets uploaded when a run fails.
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    ...(STATIC ? { navigationTimeout: 40_000 } : {}),
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'], browserName: 'chromium' } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: STATIC
    ? {
        // A small server of our own (scripts/static-server.mjs): it streams and closes every file, so a whole
        // project's run never runs out of file handles on Windows.
        command: `node scripts/static-server.mjs out ${PORT}`,
        url: BASE_URL,
        // A stale server on this port would serve an old (or non-test-mode) build without notice.
        reuseExistingServer: false,
        timeout: 60_000,
      }
    : {
        command: `npx next dev --port ${PORT}`,
        url: BASE_URL,
        env: { NEXT_PUBLIC_TEST_MODE: '1' },
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
