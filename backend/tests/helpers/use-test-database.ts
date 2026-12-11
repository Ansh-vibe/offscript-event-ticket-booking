import { config } from 'dotenv';
import { resolveTestDatabaseUrl } from './database-guard.js';

config({ quiet: true });

// Destructive suites may only run against the verified isolated test database.
// DATABASE_URL is replaced so application code cannot reach the development database.
process.env.DATABASE_URL = resolveTestDatabaseUrl(process.env);
