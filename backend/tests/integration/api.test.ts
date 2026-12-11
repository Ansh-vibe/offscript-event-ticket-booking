import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/utils/prisma.js';
import { createEvent, createUser, daysFromNow, resetDatabase, uniqueCode, uniqueEmail } from '../helpers/db.js';

const app = createApp({ authRateLimitMax: 1000 });

beforeEach(async () => {
  await resetDatabase();
});

describe('authentication', () => {
  it('registers a user without exposing the password hash', async () => {
    const email = uniqueEmail('signup');
    const response = await request(app).post('/api/auth/register').send({ email, password: 'Password123' });

    expect(response.status).toBe(201);
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({ email, role: 'USER' });
    expect(JSON.stringify(response.body)).not.toContain('passwordHash');
  });

  it('rejects a duplicate email with 409', async () => {
    const email = uniqueEmail('dupe');
    await request(app).post('/api/auth/register').send({ email, password: 'Password123' });
    const response = await request(app).post('/api/auth/register').send({ email, password: 'Password123' });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('rejects a wrong password and a valid login succeeds', async () => {
    const email = uniqueEmail('login');
    await createUser({ email, password: 'Password123' });

    const wrong = await request(app).post('/api/auth/login').send({ email, password: 'WrongPassword1' });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');

    const ok = await request(app).post('/api/auth/login').send({ email, password: 'Password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.accessToken).toEqual(expect.any(String));
  });

  it('returns validation details for a malformed body', async () => {
    const response = await request(app).post('/api/auth/register').send({ email: 'not-an-email', password: 'x' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.length).toBeGreaterThan(0);
  });

  it('rate limits repeated auth attempts', async () => {
    const limited = createApp({ authRateLimitMax: 2 });
    const attempt = () => request(limited).post('/api/auth/login').send({ email: uniqueEmail(), password: 'Password123' });

    await attempt();
    await attempt();
    const third = await attempt();

    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe('RATE_LIMITED');
  });
});

describe('events', () => {
  it('requires authentication to list events', async () => {
    const response = await request(app).get('/api/events');
    expect(response.status).toBe(401);
  });

  it('lets only administrators create events', async () => {
    const user = await createUser();
    const admin = await createUser({ role: 'ADMIN' });
    const payload = {
      code: uniqueCode(),
      name: 'Launch Night',
      venue: 'Main Hall',
      category: 'CONCERT',
      startsAt: daysFromNow(10).toISOString(),
      ticketPrice: '25.50',
      availableSeats: 100,
    };

    const forbidden = await request(app).post('/api/events').set('Authorization', `Bearer ${user.token}`).send(payload);
    expect(forbidden.status).toBe(403);

    const created = await request(app).post('/api/events').set('Authorization', `Bearer ${admin.token}`).send(payload);
    expect(created.status).toBe(201);
    expect(created.body.event.ticketPrice).toBe('25.50');
  });

  it('lists only upcoming events and filters by venue', async () => {
    const user = await createUser();
    await createEvent({ name: 'Upcoming Show', venue: 'Riverside Arena', startsAt: daysFromNow(3) });
    await createEvent({ name: 'Old Show', venue: 'Riverside Arena', startsAt: daysFromNow(-3) });
    await createEvent({ name: 'Other Venue Show', venue: 'Harbor Hall', startsAt: daysFromNow(4) });

    const response = await request(app)
      .get('/api/events')
      .query({ venue: 'riverside' })
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.map((event: { name: string }) => event.name)).toEqual(['Upcoming Show']);
  });

  it('treats search input as data, not SQL', async () => {
    const user = await createUser();
    await createEvent({ name: 'Real Event' });

    const response = await request(app)
      .get('/api/events')
      .query({ q: "' OR 1=1 --" })
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(0);
  });

  it('rejects duplicate event codes', async () => {
    const admin = await createUser({ role: 'ADMIN' });
    const code = uniqueCode();
    await createEvent({ code });

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        code,
        name: 'Copy',
        venue: 'Hall',
        category: 'OTHER',
        startsAt: daysFromNow(5).toISOString(),
        ticketPrice: '10.00',
        availableSeats: 5,
      });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });
});

describe('bookings', () => {
  it('books tickets, snapshots the price, and decrements seats in the database', async () => {
    const user = await createUser();
    const event = await createEvent({ ticketPrice: '20.00', availableSeats: 10 });

    const response = await request(app)
      .post(`/api/events/${event.id}/bookings`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({ status: 'CONFIRMED', tickets: 2, ticketPrice: '20.00', totalPrice: '40.00' });

    const refreshed = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(refreshed.availableSeats).toBe(8);
  });

  it('rejects booking more tickets than remain', async () => {
    const user = await createUser();
    const event = await createEvent({ availableSeats: 1 });

    const response = await request(app)
      .post(`/api/events/${event.id}/bookings`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('INSUFFICIENT_SEATS');
  });

  it('rejects booking an event that has already started', async () => {
    const user = await createUser();
    const event = await createEvent({ startsAt: daysFromNow(-1) });

    const response = await request(app)
      .post(`/api/events/${event.id}/bookings`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
  });

  it('lets only the owner cancel, restores seats once, and refuses a second cancel', async () => {
    const owner = await createUser();
    const stranger = await createUser();
    const event = await createEvent({ availableSeats: 5 });
    const booked = await request(app)
      .post(`/api/events/${event.id}/bookings`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ tickets: 3 });
    const bookingId = booked.body.booking.id as string;

    const foreign = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${stranger.token}`);
    expect(foreign.status).toBe(403);

    const cancelled = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe('CANCELLED');

    const again = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(again.status).toBe(409);

    const refreshed = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(refreshed.availableSeats).toBe(5);
  });

  it('blocks deleting an event that has bookings', async () => {
    const admin = await createUser({ role: 'ADMIN' });
    const user = await createUser();
    const event = await createEvent();
    await request(app).post(`/api/events/${event.id}/bookings`).set('Authorization', `Bearer ${user.token}`).send({ tickets: 1 });

    const response = await request(app).delete(`/api/events/${event.id}`).set('Authorization', `Bearer ${admin.token}`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_HAS_BOOKINGS');
  });

  it('lists only the caller bookings', async () => {
    const user = await createUser();
    const other = await createUser();
    const event = await createEvent({ availableSeats: 10 });
    await request(app).post(`/api/events/${event.id}/bookings`).set('Authorization', `Bearer ${user.token}`).send({ tickets: 1 });
    await request(app).post(`/api/events/${event.id}/bookings`).set('Authorization', `Bearer ${other.token}`).send({ tickets: 1 });

    const response = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
