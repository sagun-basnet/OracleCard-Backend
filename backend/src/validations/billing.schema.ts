import { z } from 'zod';

export const checkoutSchema = z.object({
  planId: z.number().int().positive(),
  promoCode: z.string().optional(),
  provider: z.enum(['RAZORPAY', 'STRIPE', 'PAYPAL']).default('RAZORPAY'),
});

export const confirmSchema = z.object({
  planId: z.number().int().positive(),
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
  promoCode: z.string().optional(),
});

export const updateSubscriptionSchema = z.object({
  cancelAtPeriodEnd: z.boolean(),
});

export const redeemSchema = z.object({
  code: z.string(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ConfirmInput = z.infer<typeof confirmSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
export type RedeemInput = z.infer<typeof redeemSchema>;
