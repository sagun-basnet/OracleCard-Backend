"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const razorpay_1 = __importDefault(require("razorpay"));
const crypto_1 = __importDefault(require("crypto"));
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
let razorpay = null;
if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    console.warn('Razorpay API keys not configured, billing functionality may be limited.');
}
else {
    razorpay = new razorpay_1.default({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
    });
}
const billingService = {
    async getPlans() {
        const plans = await prismaClient_1.default.subscriptionPlan.findMany({
            where: { isActive: true },
            orderBy: { interval: 'asc' },
        });
        return { plans };
    },
    async checkout(userId, data) {
        const { planId, promoCode: promoCodeStr, provider } = data;
        const plan = await prismaClient_1.default.subscriptionPlan.findFirst({
            where: { id: planId, isActive: true },
        });
        if (!plan) {
            throw new AppError_1.AppError(404, 'error', 'Subscription plan not found or is not active.');
        }
        let amount = plan.priceCents;
        let promoCode;
        if (promoCodeStr) {
            promoCode = await prismaClient_1.default.promoCode.findFirst({
                where: {
                    code: promoCodeStr,
                    isActive: true,
                    expiresAt: { gt: new Date() },
                },
            });
            if (promoCode) {
                if (promoCode.discountPercent) {
                    amount = amount - (amount * promoCode.discountPercent) / 100;
                }
                else if (promoCode.discountCents) {
                    amount = amount - promoCode.discountCents;
                }
            }
        }
        const options = {
            amount: Math.round(amount),
            currency: plan.currency,
            receipt: `receipt_user_${userId}_plan_${planId}`,
            notes: {
                planId: plan.id,
                userId: userId,
                ...(promoCode && { promoCode: promoCode.code }),
            },
        };
        if (!razorpay) {
            throw new AppError_1.AppError(500, 'error', 'Razorpay is not configured.');
        }
        const order = await razorpay.orders.create(options);
        await prismaClient_1.default.payment.create({
            data: {
                userId,
                planId,
                provider,
                status: 'PENDING',
                amountCents: Math.round(amount),
                currency: plan.currency,
                razorpayOrderId: order.id,
            },
        });
        return {
            provider,
            order: {
                orderId: order.id,
                amountCents: order.amount,
                currency: order.currency,
                notes: order.notes,
            },
            publicKey: RAZORPAY_KEY_ID,
        };
    },
    async confirm(userId, data) {
        const { planId, razorpayOrderId, razorpayPaymentId, razorpaySignature, promoCode: promoCodeStr } = data;
        if (!RAZORPAY_KEY_SECRET) {
            throw new AppError_1.AppError(500, 'error', 'Razorpay secret is not configured.');
        }
        const generatedSignature = crypto_1.default
            .createHmac('sha256', RAZORPAY_KEY_SECRET)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest('hex');
        if (generatedSignature !== razorpaySignature) {
            throw new AppError_1.AppError(422, 'error', 'Invalid payment signature.');
        }
        const payment = await prismaClient_1.default.payment.findFirst({
            where: { razorpayOrderId },
        });
        if (!payment) {
            throw new AppError_1.AppError(404, 'error', 'Payment record not found.');
        }
        await prismaClient_1.default.payment.update({
            where: { id: payment.id },
            data: {
                status: 'SUCCEEDED',
                razorpayPaymentId,
                razorpaySignature,
            },
        });
        const plan = await prismaClient_1.default.subscriptionPlan.findUnique({ where: { id: planId } });
        if (!plan) {
            throw new AppError_1.AppError(404, 'error', 'Plan not found');
        }
        const now = new Date();
        const currentPeriodEnd = new Date(now);
        if (plan.interval === 'MONTH') {
            currentPeriodEnd.setMonth(now.getMonth() + 1);
        }
        else if (plan.interval === 'YEAR') {
            currentPeriodEnd.setFullYear(now.getFullYear() + 1);
        }
        const subscription = await prismaClient_1.default.subscription.create({
            data: {
                userId,
                planId,
                status: 'ACTIVE',
                startedAt: now,
                currentPeriodStart: now,
                currentPeriodEnd: currentPeriodEnd,
            },
        });
        if (promoCodeStr) {
            const promoCode = await prismaClient_1.default.promoCode.findUnique({ where: { code: promoCodeStr } });
            if (promoCode) {
                await prismaClient_1.default.promoRedemption.create({
                    data: {
                        promoId: promoCode.id,
                        userId: userId,
                    }
                });
            }
        }
        return {
            subscriptionId: subscription.id,
            status: subscription.status,
            currentPeriodStart: subscription.currentPeriodStart,
            currentPeriodEnd: subscription.currentPeriodEnd,
        };
    },
    async getSubscription(userId) {
        const subscription = await prismaClient_1.default.subscription.findFirst({
            where: { userId, status: 'ACTIVE' },
            include: { plan: true },
            orderBy: { startedAt: 'desc' },
        });
        if (!subscription) {
            return { status: 'FREE' };
        }
        return {
            plan: {
                id: subscription.plan.id,
                name: subscription.plan.name,
                interval: subscription.plan.interval,
            },
            status: subscription.status,
            currentPeriodStart: subscription.currentPeriodStart,
            currentPeriodEnd: subscription.currentPeriodEnd,
            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
            nextBillingDate: subscription.currentPeriodEnd.toISOString().split('T')[0],
        };
    },
    async updateSubscription(userId, data) {
        const { cancelAtPeriodEnd } = data;
        const subscription = await prismaClient_1.default.subscription.findFirst({
            where: { userId, status: 'ACTIVE' },
        });
        if (!subscription) {
            throw new AppError_1.AppError(404, 'error', 'No active subscription found.');
        }
        await prismaClient_1.default.subscription.update({
            where: { id: subscription.id },
            data: { cancelAtPeriodEnd },
        });
        return { success: true };
    },
    async redeemPromoCode(userId, data) {
        const { code } = data;
        const promoCode = await prismaClient_1.default.promoCode.findFirst({
            where: {
                code,
                isActive: true,
                expiresAt: { gt: new Date() },
            },
        });
        if (!promoCode) {
            throw new AppError_1.AppError(404, 'error', 'Promo code is invalid or has expired.');
        }
        const existingRedemption = await prismaClient_1.default.promoRedemption.findFirst({
            where: { promoId: promoCode.id, userId },
        });
        if (existingRedemption) {
            throw new AppError_1.AppError(409, 'error', 'Promo code already redeemed.');
        }
        await prismaClient_1.default.promoRedemption.create({
            data: {
                promoId: promoCode.id,
                userId,
            },
        });
        return {
            applied: true,
            discountPercent: promoCode.discountPercent,
            discountCents: promoCode.discountCents,
            applies: 'NEXT_CHECKOUT_OR_NEXT_CYCLE',
        };
    },
    async getPayments(userId, limit, cursor) {
        const payments = await prismaClient_1.default.payment.findMany({
            where: { userId },
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: { createdAt: 'desc' },
        });
        const nextCursor = payments.length === limit ? payments[limit - 1].id : null;
        return { items: payments, nextCursor };
    },
};
exports.default = billingService;
//# sourceMappingURL=billing.service.js.map