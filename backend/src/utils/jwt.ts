import jwt, { type SignOptions } from 'jsonwebtoken';
import { z } from 'zod';

export const ROLES = ['USER', 'ADMIN'] as const;

export interface AccessTokenClaims {
  sub: string;
  role: (typeof ROLES)[number];
}

const claimsSchema = z.object({
  sub: z.string().min(1),
  role: z.enum(ROLES),
});

export function signAccessToken(claims: AccessTokenClaims, secret: string, expiresIn: string): string {
  return jwt.sign(claims, secret, {
    algorithm: 'HS256',
    expiresIn: expiresIn as SignOptions['expiresIn'],
  });
}

// Pinning the algorithm blocks "alg: none" and algorithm-confusion attacks.
export function verifyAccessToken(token: string, secret: string): AccessTokenClaims {
  const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
  const { sub, role } = claimsSchema.parse(decoded);
  return { sub, role };
}
