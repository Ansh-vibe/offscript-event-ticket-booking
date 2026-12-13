import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { getEnv } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { authRoutes } from './routes/auth.routes.js';
import { bookingRoutes } from './routes/booking.routes.js';
import { eventRoutes } from './routes/event.routes.js';
import { healthRoutes } from './routes/health.routes.js';

export interface AppOptions {
  authRateLimitMax?: number;
}

const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;

export function createApp(options: AppOptions = {}) {
  const env = getEnv();
  const app = express();

  app.set('trust proxy', env.NODE_ENV === 'production' ? 1 : false);
  // Vercel's Express preset type-checks with different interop settings;
  // helmet's runtime export is callable in both environments.
  app.use((helmet as unknown as () => express.RequestHandler)());
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', healthRoutes);
  app.use(
    '/api/auth',
    rateLimit({
      windowMs: AUTH_RATE_WINDOW_MS,
      limit: options.authRateLimitMax ?? 20,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (_req, res) => {
        res.status(429).json({
          error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again later.' },
        });
      },
    }),
    authRoutes,
  );
  app.use('/api/events', eventRoutes);
  app.use('/api/bookings', bookingRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
