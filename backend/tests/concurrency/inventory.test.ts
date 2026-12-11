import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/utils/prisma.js';
import { createEvent, createUser, resetDatabase } from '../helpers/db.js';

const app = createApp({ authRateLimitMax: 1000 });

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('seat inventory under concurrency', () => {
  it('never oversells: 20 simultaneous single-ticket requests for 5 seats yield exactly 5 bookings', async () => {
    const event = await createEvent({ availableSeats: 5 });
    const buyers = await Promise.all(Array.from({ length: 20 }, () => createUser()));

    const responses = await Promise.all(
      buyers.map((buyer) =>
        request(app)
          .post(`/api/events/${event.id}/bookings`)
          .set('Authorization', `Bearer ${buyer.token}`)
          .send({ tickets: 1 }),
      ),
    );

    const succeeded = responses.filter((response) => response.status === 201);
    const soldOut = responses.filter((response) => response.status === 409);
    expect(succeeded).toHaveLength(5);
    expect(soldOut).toHaveLength(15);

    const refreshed = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(refreshed.availableSeats).toBe(0);
    const bookings = await prisma.booking.count({ where: { eventId: event.id, status: 'CONFIRMED' } });
    expect(bookings).toBe(5);
  });

  it('restores seats exactly once when the same booking is cancelled concurrently', async () => {
    const owner = await createUser();
    const event = await createEvent({ availableSeats: 4 });
    const booked = await request(app)
      .post(`/api/events/${event.id}/bookings`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ tickets: 2 });
    const bookingId = booked.body.booking.id as string;

    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', `Bearer ${owner.token}`),
      ),
    );

    expect(responses.filter((response) => response.status === 200)).toHaveLength(1);
    expect(responses.filter((response) => response.status === 409)).toHaveLength(7);

    const refreshed = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(refreshed.availableSeats).toBe(4);
  });
});
