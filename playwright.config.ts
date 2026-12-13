import { defineConfig } from '@playwright/test';

// E2E runs against the real frontend + Express API + PostgreSQL.
// Start both servers first (see README), or set E2E_BASE_URL to a deployed URL.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'retain-on-failure',
    // Set PW_CHROMIUM_PATH when the bundled browser download is unavailable
    // and a system/cached Chromium should be used instead.
    ...(process.env.PW_CHROMIUM_PATH
      ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH, args: ['--no-sandbox'] } }
      : {}),
  },
});
