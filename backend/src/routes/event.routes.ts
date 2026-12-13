import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller.js';
import * as eventController from '../controllers/event.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

export const eventRoutes = Router();

eventRoutes.use(requireAuth);
eventRoutes.get('/', eventController.listEvents);
eventRoutes.get('/search', eventController.listEvents);
eventRoutes.get('/:id', eventController.getEvent);
eventRoutes.post('/', requireAdmin, eventController.createEvent);
eventRoutes.put('/:id', requireAdmin, eventController.updateEvent);
eventRoutes.delete('/:id', requireAdmin, eventController.deleteEvent);
eventRoutes.post('/:id/add-seats', requireAdmin, eventController.addSeats);
eventRoutes.post('/:id/book', bookingController.bookEvent);
