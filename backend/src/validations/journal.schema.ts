import { z } from 'zod';

export const createJournalEntrySchema = z.object({
  content: z.string().min(1, 'Content cannot be empty'),
  promptId: z.number().int().positive(),
});

export const updateJournalEntrySchema = z.object({
  content: z.string().min(1, 'Content cannot be empty'),
});

export type CreateJournalEntryInput = z.infer<typeof createJournalEntrySchema>;
export type UpdateJournalEntryInput = z.infer<typeof updateJournalEntrySchema>;
