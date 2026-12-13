import 'dotenv/config';
import { createApp } from '../src/app.js';

// Vercel serverless entry point: the same Express app used by src/server.ts,
// exported as a request handler. Local development keeps using `npm run dev`.
export default createApp();
