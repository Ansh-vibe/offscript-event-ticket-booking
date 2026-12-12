import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/utils/prisma.js';
import { createEvent, createUser, resetDatabase } from '../helpers/db.js';
import { postJson, startServer } from '../helpers/http.js';

const app = createApp({ authRateLimitMax: 1000 });

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

// The exact scenario from the assessment brief, over real HTTP connections:
// 3 seats remain, two simultaneous requests each ask for 2 tickets.
describe('assessment concurrency scenario', () => {
  it('lets exactly one of two concurrent 2-ticket requests succeed when 3 seats remain', async () => {
    const event = await createEvent({ availableSeats: 3 });
    const [alice, bob] = await Promise.all([createUser(), createUser()]);
    const server = await startServer(app);
    try {
      const responses = await Promise.all([
        postJson(server.baseUrl, `/api/events/${event.id}/book`, { tickets: 2 }, alice.token),
        postJson(server.baseUrl, `/api/events/${event.id}/book`, { tickets: 2 }, bob.token),
      ]);

      expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);

      const refreshed = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      expect(refreshed.availableSeats).toBe(1);
      const bookings = await prisma.booking.findMany({ where: { eventId: event.id, status: 'CONFIRMED' } });
      expect(bookings).toHaveLength(1);
      expect(bookings[0]?.tickets).toBe(2);
    } finally {
      await server.close();
    }
  });
});
