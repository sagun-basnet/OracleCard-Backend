import { z } from 'zod';

export const adminSigninSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const grantPromoSchema = z.object({
  code: z.string(),
});

export const deckCreateSchema = z.object({
    name: z.string(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
});

export const deckUpdateSchema = z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
});

export const cardSchema = z.object({
    deckId: z.coerce.number().int(),
    message: z.string(),
    title: z.string().optional(),
    imageUrl: z.string().url().optional(),
    visibility: z.enum(['FREE', 'PREMIUM']).optional(),
    isActive: z.coerce.boolean().optional(),
});

export const guidanceCreateSchema = z.object({
    title: z.string(),
    message: z.string(),
    audioUrl: z.string().url().optional(),
    visibility: z.enum(['FREE', 'PREMIUM']).optional(),
    scheduleAt: z.string().datetime().nullable().optional(),
});

export const guidanceUpdateSchema = z.object({
    title: z.string().optional(),
    message: z.string().optional(),
    audioUrl: z.string().url().nullable().optional(),
    visibility: z.enum(['FREE', 'PREMIUM']).optional(),
    scheduleAt: z.string().datetime().nullable().optional(),
});

export const meditationCreateSchema = z.object({
    title: z.string(),
    description: z.string().optional(),
    audioUrl: z.string().url().optional(),
    visibility: z.enum(['FREE', 'PREMIUM']).optional(),
    isDownloadable: z.coerce.boolean().optional(),
});

export const meditationUpdateSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    audioUrl: z.string().url().optional(),
    visibility: z.enum(['FREE', 'PREMIUM']).optional(),
    isDownloadable: z.coerce.boolean().optional(),
});

export const broadcastCreateSchema = z.object({
    title: z.string(),
    message: z.string().optional(),
    type: z.enum(['AUDIO', 'VIDEO', 'TEXT']).optional(),
    mediaUrl: z.string().url().optional(),
    scheduleAt: z.string().datetime().optional(),
    audience: z.enum(['ALL', 'FREE', 'PREMIUM']).optional(),
});

export const broadcastUpdateSchema = z.object({
    title: z.string().optional(),
    message: z.string().optional(),
    type: z.enum(['AUDIO', 'VIDEO', 'TEXT']).optional(),
    mediaUrl: z.string().url().optional(),
    scheduleAt: z.string().datetime().optional(),
    audience: z.enum(['ALL', 'FREE', 'PREMIUM']).optional(),
});

export const sessionCreateSchema = z.object({
    title: z.string(),
    description: z.string().optional(),
    startTime: z.string().datetime(),
    endTime: z.string().datetime(),
    timezone: z.string().optional(),
    zoomUrl: z.string().url(),
    isPremiumOnly: z.boolean().optional(),
});

export const sessionUpdateSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    startTime: z.string().datetime().optional(),
    endTime: z.string().datetime().optional(),
    timezone: z.string().optional(),
    zoomUrl: z.string().url().optional(),
    isPremiumOnly: z.boolean().optional(),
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

export const previewTargetsSchema = z.object({
  segment: z.enum(['ALL', 'FREE', 'PREMIUM']),
  filters: z.object({
    activeSinceDays: z.number().int().positive().optional(),
    hasDevice: z.boolean().optional(),
    timezoneIn: z.array(z.string()).optional(),
  }).optional(),
});

export type AdminSigninInput = z.infer<typeof adminSigninSchema>;
export type GrantPromoInput = z.infer<typeof grantPromoSchema>;
export type DeckCreateInput = z.infer<typeof deckCreateSchema>;
export type DeckUpdateInput = z.infer<typeof deckUpdateSchema>;
export type CardInput = z.infer<typeof cardSchema>;
export type GuidanceCreateInput = z.infer<typeof guidanceCreateSchema>;
export type GuidanceUpdateInput = z.infer<typeof guidanceUpdateSchema>;
export type MeditationCreateInput = z.infer<typeof meditationCreateSchema>;
export type MeditationUpdateInput = z.infer<typeof meditationUpdateSchema>;
export type BroadcastCreateInput = z.infer<typeof broadcastCreateSchema>;
export type BroadcastUpdateInput = z.infer<typeof broadcastUpdateSchema>;
export type SessionCreateInput = z.infer<typeof sessionCreateSchema>;
export type SessionUpdateInput = z.infer<typeof sessionUpdateSchema>;
export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
export type PreviewTargetsInput = z.infer<typeof previewTargetsSchema>;
