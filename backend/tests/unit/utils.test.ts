import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { normalizeEmail } from '../../src/utils/email.js';
import { formatMoney, multiplyTickets, parseTicketPrice } from '../../src/utils/money.js';
import { hashPassword, verifyPassword } from '../../src/utils/password.js';
import { signAccessToken, verifyAccessToken } from '../../src/utils/jwt.js';

const SECRET = 'x'.repeat(32);

describe('normalizeEmail', () => {
  it('trims whitespace and lowercases the address', () => {
    expect(normalizeEmail('  Ada.Lovelace@Example.COM ')).toBe('ada.lovelace@example.com');
  });
});

describe('money helpers', () => {
  it('multiplies decimal prices exactly where binary floating point would drift', () => {
    expect(multiplyTickets('0.10', 3).toFixed(2)).toBe('0.30');
    expect(multiplyTickets('19.99', 3).toFixed(2)).toBe('59.97');
    expect(multiplyTickets('1234.50', 50).toFixed(2)).toBe('61725.00');
  });

  it('normalizes accepted price input to two decimal places', () => {
    expect(parseTicketPrice('25')).toBe('25.00');
    expect(parseTicketPrice(25.5)).toBe('25.50');
    expect(parseTicketPrice('0.00')).toBe('0.00');
  });

  it.each(['-1', '1.234', 'abc', '', 12.345, Number.NaN])('rejects invalid price %s', (value) => {
    expect(() => parseTicketPrice(value as string | number)).toThrow();
  });

  it('formats Prisma decimals for API output with two fraction digits', () => {
    expect(formatMoney(new Prisma.Decimal('12.5'))).toBe('12.50');
  });
});

describe('password hashing', () => {
  it('never stores the plaintext password and uses a bcrypt hash', async () => {
    const hash = await hashPassword('Correct-Horse-1');
    expect(hash).not.toContain('Correct-Horse-1');
    expect(hash).toMatch(/^\$2[aby]\$\d{2}\$/);
  });

  it('verifies only the original password', async () => {
    const hash = await hashPassword('Correct-Horse-1');
    await expect(verifyPassword('Correct-Horse-1', hash)).resolves.toBe(true);
    await expect(verifyPassword('Correct-Horse-2', hash)).resolves.toBe(false);
  });

  it('salts each hash so identical passwords produce different hashes', async () => {
    expect(await hashPassword('same-password')).not.toBe(await hashPassword('same-password'));
  });
});

describe('access tokens', () => {
  it('round-trips the subject and role', () => {
    const token = signAccessToken({ sub: 'user-1', role: 'ADMIN' }, SECRET, '1h');
    expect(verifyAccessToken(token, SECRET)).toEqual({ sub: 'user-1', role: 'ADMIN' });
  });

  it('rejects a token signed with a different secret', () => {
    const token = signAccessToken({ sub: 'user-1', role: 'USER' }, SECRET, '1h');
    expect(() => verifyAccessToken(token, 'y'.repeat(32))).toThrow();
  });

  it('rejects an expired token', () => {
    const expired = jwt.sign({ sub: 'user-1', role: 'USER', exp: Math.floor(Date.now() / 1000) - 10 }, SECRET);
    expect(() => verifyAccessToken(expired, SECRET)).toThrow();
  });

  it('rejects unsigned tokens that claim the none algorithm', () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: 'user-1', role: 'ADMIN' })).toString('base64url');
    expect(() => verifyAccessToken(`${header}.${payload}.`, SECRET)).toThrow();
  });

  it('rejects malformed tokens and tokens with unexpected claim shapes', () => {
    expect(() => verifyAccessToken('not-a-jwt', SECRET)).toThrow();
    const badRole = jwt.sign({ sub: 'user-1', role: 'SUPERUSER' }, SECRET);
    expect(() => verifyAccessToken(badRole, SECRET)).toThrow();
  });
});
