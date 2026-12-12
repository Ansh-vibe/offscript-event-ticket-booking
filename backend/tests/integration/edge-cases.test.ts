import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/utils/prisma.js';
import { createEvent, createUser, daysFromNow, resetDatabase, uniqueCode, uniqueEmail } from '../helpers/db.js';

const app = createApp({ authRateLimitMax: 1000 });
const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

beforeEach(async () => {
  await resetDatabase();
});

describe('privilege escalation and token handling', () => {
  it('never lets registration self-assign the ADMIN role', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: uniqueEmail('escalate'), password: 'Password123', role: 'ADMIN' });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('USER');

    const payload = {
      code: uniqueCode(), name: 'Nope', venue: 'Hall', category: 'CONCERT',
      startsAt: daysFromNow(5).toISOString(), ticketPrice: '10.00', availableSeats: 5,
    };
    const forbidden = await request(app).post('/api/events').set(auth(response.body.accessToken)).send(payload);
    expect(forbidden.status).toBe(403);
  });

  it('rejects malformed and garbage bearer tokens with 401', async () => {
    for (const header of ['Bearer not-a-token', 'Token abc', 'Bearer a.b.c']) {
      const response = await request(app).get('/api/events').set('Authorization', header);
      expect(response.status).toBe(401);
    }
  });
});

describe('admin event management', () => {
  it('rejects duplicate event codes on update as well as create', async () => {
    const admin = await createUser({ role: 'ADMIN' });
    const first = await createEvent({ code: 'FIRST-001' });
    const second = await createEvent({ code: 'SECOND-002' });

    const response = await request(app)
      .put(`/api/events/${second.id}`)
      .set(auth(admin.token))
      .send({ code: first.code });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  it('forbids normal users from update, delete and add-seats; admin add-seats works', async () => {
    const user = await createUser();
    const admin = await createUser({ role: 'ADMIN' });
    const event = await createEvent({ availableSeats: 3 });

    expect((await request(app).put(`/api/events/${event.id}`).set(auth(user.token)).send({ name: 'X' })).status).toBe(403);
    expect((await request(app).delete(`/api/events/${event.id}`).set(auth(user.token))).status).toBe(403);
    expect((await request(app).post(`/api/events/${event.id}/add-seats`).set(auth(user.token)).send({ seats: 50 })).status).toBe(403);

    const added = await request(app).post(`/api/events/${event.id}/add-seats`).set(auth(admin.token)).send({ seats: 50 });
    expect(added.status).toBe(200);
    expect(added.body.event.availableSeats).toBe(53);

    const invalid = await request(app).post(`/api/events/${event.id}/add-seats`).set(auth(admin.token)).send({ seats: 0 });
    expect(invalid.status).toBe(400);
    const after = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(after.availableSeats).toBe(53);
  });

  it('deletes an event without bookings and 404s for unknown ids', async () => {
    const admin = await createUser({ role: 'ADMIN' });
    const event = await createEvent();

    expect((await request(app).delete(`/api/events/${event.id}`).set(auth(admin.token))).status).toBe(204);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).toBeNull();

    const missing = await request(app)
      .delete('/api/events/00000000-0000-4000-8000-000000000000')
      .set(auth(admin.token));
    expect(missing.status).toBe(404);
  });
});

describe('search filters', () => {
  it('combines name, venue, category, date range and price range', async () => {
    const user = await createUser();
    await createEvent({ name: 'Jazz Night Live', venue: 'Blue Note Hall', category: 'CONCERT', startsAt: daysFromNow(10), ticketPrice: '40.00' });
    await createEvent({ name: 'Jazz Brunch', venue: 'Blue Note Hall', category: 'CONCERT', startsAt: daysFromNow(10), ticketPrice: '90.00' });
    await createEvent({ name: 'Jazz Night Live', venue: 'Other Hall', category: 'CONCERT', startsAt: daysFromNow(10), ticketPrice: '40.00' });
    await createEvent({ name: 'Jazz Night Live', venue: 'Blue Note Hall', category: 'THEATRE', startsAt: daysFromNow(10), ticketPrice: '40.00' });
    await createEvent({ name: 'Jazz Night Live', venue: 'Blue Note Hall', category: 'CONCERT', startsAt: daysFromNow(60), ticketPrice: '40.00' });

    const from = daysFromNow(5).toISOString().slice(0, 10);
    const to = daysFromNow(20).toISOString().slice(0, 10);
    const response = await request(app)
      .get('/api/events/search')
      .query({ q: 'jazz night', venue: 'blue note', category: 'CONCERT', from, to, minPrice: '30.00', maxPrice: '50.00' })
      .set(auth(user.token));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].ticketPrice).toBe('40.00');
  });

  it('rejects malformed search filters with 400', async () => {
    const user = await createUser();
    for (const query of [{ category: 'NOPE' }, { minPrice: 'abc' }, { from: '10-01-2027' }, { minPrice: '50', maxPrice: '10' }]) {
      const response = await request(app).get('/api/events/search').query(query).set(auth(user.token));
      expect(response.status).toBe(400);
    }
  });
});

describe('booking validation and snapshots', () => {
  it('rejects zero, negative, decimal, string and missing ticket quantities without touching inventory', async () => {
    const user = await createUser();
    const event = await createEvent({ availableSeats: 10 });

    for (const body of [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, { tickets: '2' }, {}, { tickets: null }]) {
      const response = await request(app).post(`/api/events/${event.id}/book`).set(auth(user.token)).send(body);
      expect(response.status).toBe(400);
    }
    const after = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(after.availableSeats).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('keeps the original price snapshot after the event price changes', async () => {
    const user = await createUser();
    const admin = await createUser({ role: 'ADMIN' });
    const event = await createEvent({ ticketPrice: '33.33', availableSeats: 10 });

    const booked = await request(app).post(`/api/events/${event.id}/book`).set(auth(user.token)).send({ tickets: 3 });
    expect(booked.status).toBe(201);
    expect(booked.body.booking.ticketPrice).toBe('33.33');
    expect(booked.body.booking.totalPrice).toBe('99.99');

    await request(app).put(`/api/events/${event.id}`).set(auth(admin.token)).send({ ticketPrice: '50.00' });

    const mine = await request(app).get('/api/bookings/me').set(auth(user.token));
    expect(mine.body.data[0].ticketPrice).toBe('33.33');
    expect(mine.body.data[0].totalPrice).toBe('99.99');
  });

  it('rejects cancellation after the event has started and leaves inventory unchanged', async () => {
    const user = await createUser();
    const event = await createEvent({ availableSeats: 5 });
    const booked = await request(app).post(`/api/events/${event.id}/book`).set(auth(user.token)).send({ tickets: 2 });
    expect(booked.status).toBe(201);

    await prisma.event.update({ where: { id: event.id }, data: { startsAt: daysFromNow(-1) } });

    const cancelled = await request(app)
      .post(`/api/bookings/${booked.body.booking.id}/cancel`)
      .set(auth(user.token))
      .send({});
    expect(cancelled.status).toBe(409);

    const after = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(after.availableSeats).toBe(3);
    const booking = await prisma.booking.findUniqueOrThrow({ where: { id: booked.body.booking.id } });
    expect(booking.status).toBe('CONFIRMED');
  });
});
