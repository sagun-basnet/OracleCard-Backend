import { z } from 'zod';

export const createProfileSchema = z.object({
  timezone: z.string().optional(),
  bio: z.string().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().optional(),
  timezone: z.string().optional(),
  bio: z.string().optional(),
  pushEnabled: z.boolean().optional(),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
