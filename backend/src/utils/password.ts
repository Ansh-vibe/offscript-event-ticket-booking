import bcrypt from 'bcryptjs';

const DEFAULT_BCRYPT_ROUNDS = 12;

function bcryptRounds(): number {
  const configured = Number(process.env.BCRYPT_ROUNDS ?? DEFAULT_BCRYPT_ROUNDS);
  return Number.isInteger(configured) && configured >= 4 && configured <= 15 ? configured : DEFAULT_BCRYPT_ROUNDS;
}

export function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, bcryptRounds());
}

export function verifyPassword(plainText: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(plainText, passwordHash);
}
