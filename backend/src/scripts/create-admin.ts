import 'dotenv/config';
import { normalizeEmail } from '../utils/email.js';
import { hashPassword } from '../utils/password.js';
import { prisma } from '../utils/prisma.js';

// Controlled administrator provisioning. Usage:
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='strong-password' npm run admin:create
// Creates the account, or promotes an existing account to ADMIN. The password
// is only used when the account is first created; promotion never resets it.
async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
  }
  if (password.length < 10) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters.');
  }

  const normalized = normalizeEmail(email);
  const existing = await prisma.user.findUnique({ where: { email: normalized } });
  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { role: 'ADMIN' } });
    console.log(`[admin] promoted existing account ${normalized} to ADMIN`);
  } else {
    await prisma.user.create({
      data: { email: normalized, passwordHash: await hashPassword(password), role: 'ADMIN' },
    });
    console.log(`[admin] created ADMIN account ${normalized}`);
  }
}

main()
  .catch((error: unknown) => {
    console.error('[admin] failed', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
