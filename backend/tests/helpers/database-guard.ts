const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

// Destructive test suites may only run against an isolated, clearly named database.
export function resolveTestDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error('TEST_DATABASE_URL is required to run integration tests.');
  }
  if (env.DATABASE_URL === url) {
    throw new Error('TEST_DATABASE_URL must differ from DATABASE_URL.');
  }

  const parsed = new URL(url);
  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (!databaseName.endsWith('_test')) {
    throw new Error(`Test database name must end with "_test" (got "${databaseName}").`);
  }
  if (!LOCAL_HOSTS.has(parsed.hostname) && env.ALLOW_REMOTE_TEST_DATABASE !== 'true') {
    throw new Error(
      `Refusing to use remote host "${parsed.hostname}" for tests. Set ALLOW_REMOTE_TEST_DATABASE=true to override.`,
    );
  }
  return url;
}
