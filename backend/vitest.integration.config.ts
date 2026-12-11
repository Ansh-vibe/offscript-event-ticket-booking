import { defineConfig } from 'vitest/config';

// Integration and concurrency suites share one real PostgreSQL test database,
// so files run sequentially and each suite resets that database before use.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts', 'tests/concurrency/**/*.test.ts'],
    setupFiles: ['tests/helpers/env.ts', 'tests/helpers/use-test-database.ts'],
    globalSetup: ['tests/helpers/global-setup.ts'],
    fileParallelism: false,
    pool: 'forks',
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
