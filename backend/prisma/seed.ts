import 'dotenv/config';
import { PrismaClient, type EventCategory } from '@prisma/client';
import { normalizeEmail } from '../src/utils/email.js';
import { hashPassword } from '../src/utils/password.js';

// Deterministic sample events. Dates are relative to seed time so the demo
// catalogue is always upcoming; codes are stable so re-seeding is idempotent
// (upsert by unique code) and never duplicates rows.
const prisma = new PrismaClient();

interface SeedEvent {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  daysFromNow: number;
  hourUtc: number;
  ticketPrice: string;
  availableSeats: number;
}

const EVENTS: SeedEvent[] = [
  { code: 'NEON-SKYLINE-26', name: 'Neon Skyline Live', venue: 'Riverside Arena, Mumbai', category: 'CONCERT', daysFromNow: 12, hourUtc: 14, ticketPrice: '2999.00', availableSeats: 240 },
  { code: 'INDIE-ROOTS-26', name: 'Indie Roots Festival', venue: 'Botanical Grounds, Bengaluru', category: 'CONCERT', daysFromNow: 21, hourUtc: 11, ticketPrice: '1499.00', availableSeats: 500 },
  { code: 'STACKCONF-26', name: 'StackConf India 2026', venue: 'Convention Centre, Hyderabad', category: 'CONFERENCE', daysFromNow: 30, hourUtc: 4, ticketPrice: '4999.00', availableSeats: 300 },
  { code: 'DERBY-NIGHT-26', name: 'City Derby Night', venue: 'Wankhede Stadium, Mumbai', category: 'SPORTS', daysFromNow: 9, hourUtc: 14, ticketPrice: '1999.00', availableSeats: 1200 },
  { code: 'MACBETH-26', name: 'Macbeth — A Modern Retelling', venue: 'Kamani Auditorium, Delhi', category: 'THEATRE', daysFromNow: 16, hourUtc: 13, ticketPrice: '999.00', availableSeats: 180 },
  { code: 'JAZZ-CELLAR-26', name: 'The Jazz Cellar Sessions', venue: 'Blue Note Hall, Pune', category: 'CONCERT', daysFromNow: 6, hourUtc: 15, ticketPrice: '1299.00', availableSeats: 90 },
  { code: 'AI-SUMMIT-26', name: 'Applied AI Summit', venue: 'Tech Park Auditorium, Bengaluru', category: 'CONFERENCE', daysFromNow: 40, hourUtc: 4, ticketPrice: '7499.00', availableSeats: 250 },
  { code: 'COMEDY-CLUB-26', name: 'Stand-Up Late Show', venue: 'The Comedy Club, Mumbai', category: 'OTHER', daysFromNow: 4, hourUtc: 15, ticketPrice: '799.00', availableSeats: 120 },
];

function startsAt(daysFromNow: number, hourUtc: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date;
}

async function seedEvents(): Promise<void> {
  for (const event of EVENTS) {
    const data = {
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: startsAt(event.daysFromNow, event.hourUtc),
      ticketPrice: event.ticketPrice,
      availableSeats: event.availableSeats,
    };
    await prisma.event.upsert({
      where: { code: event.code },
      update: data,
      create: { code: event.code, ...data },
    });
  }
  console.log(`[seed] ${EVENTS.length} events upserted`);
}

// An administrator is created only when ADMIN_EMAIL and ADMIN_PASSWORD are
// explicitly provided. There is no default admin account or password.
async function seedAdmin(): Promise<void> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) {
    console.log('[seed] ADMIN_EMAIL/ADMIN_PASSWORD not set; no admin created');
    return;
  }
  if (!email || !password || password.length < 10) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD (min 10 chars) to provision an admin.');
  }
  const normalized = normalizeEmail(email);
  await prisma.user.upsert({
    where: { email: normalized },
    update: { role: 'ADMIN' },
    create: { email: normalized, passwordHash: await hashPassword(password), role: 'ADMIN' },
  });
  console.log(`[seed] admin provisioned for ${normalized}`);
}

async function main(): Promise<void> {
  await seedEvents();
  await seedAdmin();
}

main()
  .catch((error: unknown) => {
    console.error('[seed] failed', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
