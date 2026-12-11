import { getEnv } from '../config/env.js';
import { toUserDto } from '../dto/mappers.js';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js';
import { AppError } from '../utils/errors.js';
import { signAccessToken } from '../utils/jwt.js';
import { normalizeEmail } from '../utils/email.js';
import { hasPrismaCode } from '../utils/prisma-errors.js';
import { prisma } from '../utils/prisma.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

let decoyHashPromise: Promise<string> | undefined;

// Checking a password against this hash for unknown emails keeps response timing the same, so the
// login endpoint cannot be used to discover which emails have accounts.
function decoyHash(): Promise<string> {
  decoyHashPromise ??= hashPassword('decoy-password-for-timing-parity');
  return decoyHashPromise;
}

function issueAccessToken(user: { id: string; role: 'USER' | 'ADMIN' }): string {
  const { JWT_SECRET, JWT_EXPIRES_IN } = getEnv();
  return signAccessToken({ sub: user.id, role: user.role }, JWT_SECRET, JWT_EXPIRES_IN);
}

export async function registerUser(input: RegisterInput) {
  const email = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await prisma.user.create({ data: { email, passwordHash } });
    return { user: toUserDto(user), accessToken: issueAccessToken(user) };
  } catch (error) {
    if (hasPrismaCode(error, 'P2002')) {
      throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
    }
    throw error;
  }
}

export async function authenticateUser(input: LoginInput) {
  const email = normalizeEmail(input.email);
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = await verifyPassword(input.password, user?.passwordHash ?? (await decoyHash()));

  if (!user || !passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }
  return { user: toUserDto(user), accessToken: issueAccessToken(user) };
}
