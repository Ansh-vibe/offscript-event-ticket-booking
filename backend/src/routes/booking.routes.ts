import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const bookingRoutes = Router();

bookingRoutes.use(requireAuth);
bookingRoutes.get('/me', bookingController.listMyBookings);
bookingRoutes.post('/:id/cancel', bookingController.cancelBooking);
