import { z } from 'zod';

export const idParamsSchema = z.object({
  id: z.string().uuid('Identifier must be a UUID'),
});
