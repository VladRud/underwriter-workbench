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
      env: { PORT: String(API_PORT), DB_FILE: 'db.e2e.json', DB_RESET: '1' },
      port: API_PORT,
      reuseExistingServer: false,
    },
    {
      command: `npx ng serve --port ${PORT} --proxy-config proxy.e2e.conf.json`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env['CI'],
      timeout: 120_000,
    },
  ],
});
