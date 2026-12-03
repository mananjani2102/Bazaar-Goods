import { z } from 'zod';

export const reviewInputSchema = z.object({
  rating: z
    .number({ error: 'Please select a rating from 1 to 5.' })
    .int({ error: 'Rating must be a whole number.' })
    .min(1, { error: 'Rating must be at least 1.' })
    .max(5, { error: 'Rating must be at most 5.' }),
  comment: z
    .string()
    .trim()
    .min(5, { error: 'Review comment must be at least 5 characters.' })
    .max(1500, { error: 'Review comment must be at most 1500 characters.' }),
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;
