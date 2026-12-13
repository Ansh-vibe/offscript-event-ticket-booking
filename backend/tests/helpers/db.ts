import type { Role } from '@prisma/client';
import { signAccessToken } from '../../src/utils/jwt.js';
import { hashPassword } from '../../src/utils/password.js';
import { prisma } from '../../src/utils/prisma.js';

let sequence = 0;

function nextSequence(): number {
  sequence += 1;
  return sequence;
}

export function uniqueEmail(prefix = 'user'): string {
  return `${prefix}${nextSequence()}-${Date.now()}@example.test`;
}

export function uniqueCode(): string {
  return `EVT-${String(nextSequence()).padStart(4, '0')}`;
}

export function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 86_400_000);
}

export function issueToken(userId: string, role: Role): string {
  return signAccessToken({ sub: userId, role }, process.env.JWT_SECRET ?? '', '1h');
}

// Refuses to truncate anything that is not a verified test database.
export async function resetDatabase(): Promise<void> {
  const [row] = await prisma.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
  if (!row?.name.endsWith('_test')) {
    throw new Error(`Refusing to reset database "${row?.name}": it is not a test database.`);
  }
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "Booking", "Event", "User" RESTART IDENTITY CASCADE');
}

export async function createUser(options: { role?: Role; email?: string; password?: string } = {}) {
  const role = options.role ?? 'USER';
  const user = await prisma.user.create({
    data: {
      email: options.email ?? uniqueEmail(role === 'ADMIN' ? 'admin' : 'user'),
      passwordHash: await hashPassword(options.password ?? 'Password123'),
      role,
    },
  });
  return { ...user, token: issueToken(user.id, user.role) };
}

export interface EventOverrides {
  code?: string;
  name?: string;
  venue?: string;
  category?: 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE' | 'OTHER';
  startsAt?: Date;
  ticketPrice?: string;
  availableSeats?: number;
}

export function createEvent(overrides: EventOverrides = {}) {
  return prisma.event.create({
    data: {
      code: overrides.code ?? uniqueCode(),
      name: overrides.name ?? 'Test Event',
      venue: overrides.venue ?? 'Test Venue',
      category: overrides.category ?? 'CONCERT',
      startsAt: overrides.startsAt ?? daysFromNow(7),
      ticketPrice: overrides.ticketPrice ?? '20.00',
      availableSeats: overrides.availableSeats ?? 10,
    },
  });
}
