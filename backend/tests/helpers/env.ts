// Deterministic test configuration. Runs before any application module is imported.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-with-at-least-32-characters';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CORS_ORIGINS = 'http://localhost:3000,https://app.example.test';
process.env.BCRYPT_ROUNDS = '4';
