import { z } from 'zod';

export const registerDeviceSchema = z.object({
  platform: z.enum(['ANDROID', 'IOS', 'WEB']), // Assuming these are the platforms
  token: z.string().min(1, 'Device token cannot be empty'),
});

export const unregisterDeviceSchema = z.object({
  token: z.string().min(1, 'Device token cannot be empty'),
});

export type RegisterDeviceInput = z.infer<typeof registerDeviceSchema>;
export type UnregisterDeviceInput = z.infer<typeof unregisterDeviceSchema>;
