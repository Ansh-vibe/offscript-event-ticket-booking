import { describe, expect, it } from 'vitest';
import { resolveTestDatabaseUrl } from '../helpers/database-guard.js';

const LOCAL_TEST_URL = 'postgresql://postgres:secret@localhost:5433/offscript_test?schema=public';
const DEVELOPMENT_URL = 'postgresql://postgres:secret@localhost:5432/offscript_dev?schema=public';

describe('resolveTestDatabaseUrl', () => {
  it('requires TEST_DATABASE_URL to be set', () => {
    expect(() => resolveTestDatabaseUrl({})).toThrow(/TEST_DATABASE_URL is required/);
  });

  it('accepts a local database whose name ends with _test', () => {
    expect(resolveTestDatabaseUrl({ TEST_DATABASE_URL: LOCAL_TEST_URL, DATABASE_URL: DEVELOPMENT_URL })).toBe(
      LOCAL_TEST_URL,
    );
  });

  it('rejects a database whose name does not identify it as a test database', () => {
    expect(() => resolveTestDatabaseUrl({ TEST_DATABASE_URL: DEVELOPMENT_URL })).toThrow(/must end with "_test"/);
  });

  it('rejects remote hosts unless ALLOW_REMOTE_TEST_DATABASE is explicitly true', () => {
    const remoteUrl = 'postgresql://user:secret@ep-example.neon.tech/offscript_test';
    expect(() => resolveTestDatabaseUrl({ TEST_DATABASE_URL: remoteUrl })).toThrow(/remote host/);
    expect(resolveTestDatabaseUrl({ TEST_DATABASE_URL: remoteUrl, ALLOW_REMOTE_TEST_DATABASE: 'true' })).toBe(
      remoteUrl,
    );
  });

  it('rejects a test URL identical to DATABASE_URL', () => {
    expect(() => resolveTestDatabaseUrl({ TEST_DATABASE_URL: LOCAL_TEST_URL, DATABASE_URL: LOCAL_TEST_URL })).toThrow(
      /must differ from DATABASE_URL/,
    );
  });
});
