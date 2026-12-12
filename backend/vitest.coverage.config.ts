import { defineConfig } from 'vitest/config';

// Full-suite coverage: unit + real-PostgreSQL integration + concurrency.
// Requires TEST_DATABASE_URL pointing at an isolated *_test database.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts', 'tests/concurrency/**/*.test.ts'],
    setupFiles: ['tests/helpers/env.ts', 'tests/helpers/use-test-database.ts'],
    globalSetup: ['tests/helpers/global-setup.ts'],
    fileParallelism: false,
    pool: 'forks',
    testTimeout: 30_000,
    hookTimeout: 60_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts', 'src/scripts/**'],
      reporter: ['text', 'json-summary'],
      reportsDirectory: 'coverage/full',
    },
  },
});
