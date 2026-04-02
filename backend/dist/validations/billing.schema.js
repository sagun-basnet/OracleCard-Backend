"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redeemSchema = exports.updateSubscriptionSchema = exports.confirmSchema = exports.checkoutSchema = void 0;
const zod_1 = require("zod");
exports.checkoutSchema = zod_1.z.object({
    planId: zod_1.z.number().int().positive(),
    promoCode: zod_1.z.string().optional(),
    provider: zod_1.z.enum(['RAZORPAY', 'STRIPE', 'PAYPAL']).default('RAZORPAY'),
});
exports.confirmSchema = zod_1.z.object({
    planId: zod_1.z.number().int().positive(),
    razorpayOrderId: zod_1.z.string(),
    razorpayPaymentId: zod_1.z.string(),
    razorpaySignature: zod_1.z.string(),
    promoCode: zod_1.z.string().optional(),
});
exports.updateSubscriptionSchema = zod_1.z.object({
    cancelAtPeriodEnd: zod_1.z.boolean(),
});
exports.redeemSchema = zod_1.z.object({
    code: zod_1.z.string(),
});
//# sourceMappingURL=billing.schema.js.map