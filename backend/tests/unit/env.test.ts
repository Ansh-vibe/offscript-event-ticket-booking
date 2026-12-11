import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';

const valid = {
  DATABASE_URL: 'postgresql://postgres:secret@localhost:5432/offscript_dev',
  JWT_SECRET: 'a-development-secret-with-at-least-32-chars',
};

describe('loadEnv', () => {
  it('applies safe defaults for optional settings', () => {
    const env = loadEnv(valid);
    expect(env).toMatchObject({ NODE_ENV: 'development', PORT: 4000, JWT_EXPIRES_IN: '1h', CORS_ORIGINS: [] });
  });

  it('requires a JWT secret of at least 32 characters', () => {
    expect(() => loadEnv({ ...valid, JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
    expect(() => loadEnv({ ...valid, JWT_SECRET: undefined })).toThrow(/JWT_SECRET/);
  });

  it('requires a PostgreSQL DATABASE_URL', () => {
    expect(() => loadEnv({ ...valid, DATABASE_URL: 'mysql://localhost/app' })).toThrow(/DATABASE_URL/);
    expect(() => loadEnv({ ...valid, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
  });

  it('parses and trims an explicit CORS origin allowlist', () => {
    const env = loadEnv({ ...valid, CORS_ORIGINS: ' https://app.example.com , http://localhost:3000 ,' });
    expect(env.CORS_ORIGINS).toEqual(['https://app.example.com', 'http://localhost:3000']);
  });

  it('refuses a wildcard CORS origin', () => {
    expect(() => loadEnv({ ...valid, CORS_ORIGINS: '*' })).toThrow(/wildcard/);
  });
});
