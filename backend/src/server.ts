import 'dotenv/config';
import { createApp } from './app.js';
import { getEnv } from './config/env.js';
import { prisma } from './utils/prisma.js';

const env = getEnv();
const server = createApp().listen(env.PORT, () => {
  console.log(`[api] listening on port ${env.PORT}`);
});

function shutdown(signal: NodeJS.Signals): void {
  console.log(`[api] ${signal} received, shutting down`);
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(0));
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
