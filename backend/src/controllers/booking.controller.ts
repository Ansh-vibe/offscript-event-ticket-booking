import type { RequestHandler } from 'express';
import { idParamsSchema } from '../schemas/common.schema.js';
import { bookingRequestSchema } from '../schemas/booking.schema.js';
import * as bookingService from '../services/booking.service.js';
import { currentUser } from '../middleware/auth.js';

export const bookEvent: RequestHandler = async (req, res) => {
  const { id: eventId } = idParamsSchema.parse(req.params);
  const { tickets } = bookingRequestSchema.parse(req.body);
  const booking = await bookingService.bookTickets({
    userId: currentUser(res).id,
    eventId,
    tickets,
    now: new Date(),
  });
  res.status(201).json({ booking });
};

export const listMyBookings: RequestHandler = async (_req, res) => {
  res.json({ data: await bookingService.listUserBookings(currentUser(res).id) });
};

export const cancelBooking: RequestHandler = async (req, res) => {
  const { id: bookingId } = idParamsSchema.parse(req.params);
  const booking = await bookingService.cancelBooking({
    userId: currentUser(res).id,
    bookingId,
    now: new Date(),
  });
  res.json({ booking });
};
