import { defineConfig, devices } from '@playwright/test';

const PORT = 4300;
/** Its own API on its own data, so e2e neither sees nor changes a dev API's data. */
const API_PORT = 3101;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // Every run starts from the seed: never reuse a server whose data an earlier run changed.
      command: `node mock-api/server.js`,
      // No artificial delay: tests that need a slow answer hold the request themselves.
      env: { PORT: String(API_PORT), DB_FILE: 'db.e2e.json', DB_RESET: '1', API_DELAY: '0' },
      port: API_PORT,
      reuseExistingServer: false,
    },
    {
      // Port 4300 is only ever this script, so a reused server always has the e2e proxy.
      command: 'npm run e2e:serve',
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env['CI'],
      timeout: 120_000,
    },
  ],
});
