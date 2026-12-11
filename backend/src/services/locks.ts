import type { Prisma } from '@prisma/client';

// Every seat-changing operation locks the event row first, then touches bookings. Keeping one lock
// order across booking, cancellation, and seat changes prevents deadlocks.
export async function lockEventRow(tx: Prisma.TransactionClient, eventId: string): Promise<void> {
  await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${eventId}::uuid FOR UPDATE`;
}
