import type { RequestHandler } from 'express';
import * as authService from '../services/auth.service.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);
  res.status(201).json(await authService.registerUser(input));
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  res.json(await authService.authenticateUser(input));
};
