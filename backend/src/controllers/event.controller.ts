import type { RequestHandler } from 'express';
import * as eventService from '../services/event.service.js';
import { idParamsSchema } from '../schemas/common.schema.js';
import { addSeatsSchema, createEventSchema, searchEventsSchema, updateEventSchema } from '../schemas/event.schema.js';

export const listEvents: RequestHandler = async (req, res) => {
  const filters = searchEventsSchema.parse(req.query);
  res.json(await eventService.searchEvents(filters, new Date()));
};

export const getEvent: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  res.json({ event: await eventService.getEvent(id) });
};

export const createEvent: RequestHandler = async (req, res) => {
  const input = createEventSchema.parse(req.body);
  res.status(201).json({ event: await eventService.createEvent(input) });
};

export const updateEvent: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  const input = updateEventSchema.parse(req.body);
  res.json({ event: await eventService.updateEvent(id, input) });
};

export const deleteEvent: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  await eventService.deleteEvent(id);
  res.status(204).end();
};

export const addSeats: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  const { seats } = addSeatsSchema.parse(req.body);
  res.json({ event: await eventService.addSeats(id, seats) });
};
