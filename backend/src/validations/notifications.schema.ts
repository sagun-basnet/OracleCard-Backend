import { z } from 'zod';

export const previewTargetsSchema = z.object({
  segment: z.enum(['ALL', 'FREE', 'PREMIUM']),
  filters: z.object({
    activeSinceDays: z.number().int().positive().optional(),
    hasDevice: z.boolean().optional(),
    timezoneIn: z.array(z.string()).optional(),
  }).optional(),
});

export const sendNotificationSchema = z.object({
  segment: z.enum(['ALL', 'FREE', 'PREMIUM']),
  channels: z.array(z.enum(['PUSH', 'INAPP', 'EMAIL'])).optional(),
  title: z.string(),
  body: z.string(),
  deepLink: z.string().url().optional(),
  scheduleAt: z.string().datetime().optional(),
  filters: z.object({
    hasDevice: z.boolean().optional(),
  }).optional(),
});

export type PreviewTargetsInput = z.infer<typeof previewTargetsSchema>;
export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
