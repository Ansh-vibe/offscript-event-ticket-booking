import type { RequestHandler, Response } from 'express';
import { getEnv } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { prisma } from '../utils/prisma.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

const BEARER_PATTERN = /^Bearer ([A-Za-z0-9._-]+)$/;

// The role is re-read from the database on every request, so demotions and deletions take effect
// immediately instead of waiting for an old token to expire.
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = BEARER_PATTERN.exec(req.headers.authorization ?? '')?.[1];
  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
    return;
  }

  const { JWT_SECRET } = getEnv();
  let subject: string;
  try {
    subject = verifyAccessToken(token, JWT_SECRET).sub;
  } catch {
    next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: subject },
    select: { id: true, email: true, role: true },
  });
  if (!user) {
    next(new AppError(401, 'UNAUTHORIZED', 'Account no longer exists'));
    return;
  }

  res.locals.user = user;
  next();
};

export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (currentUser(res).role !== 'ADMIN') {
    next(new AppError(403, 'FORBIDDEN', 'Administrator access required'));
    return;
  }
  next();
};

export function currentUser(res: Response): AuthenticatedUser {
  return res.locals.user as AuthenticatedUser;
}
