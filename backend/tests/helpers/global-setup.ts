import { execFileSync } from 'node:child_process';
import { config } from 'dotenv';
import { resolveTestDatabaseUrl } from './database-guard.js';

// Recreates the schema from committed migrations so every run starts from a known state.
export default function setupTestDatabase(): void {
  config({ quiet: true });
  const databaseUrl = resolveTestDatabaseUrl(process.env);

  execFileSync(
    process.execPath,
    ['node_modules/prisma/build/index.js', 'migrate', 'reset', '--force', '--skip-generate', '--skip-seed'],
    {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: databaseUrl },
    },
  );
}
