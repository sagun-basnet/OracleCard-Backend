"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const billing_service_1 = __importDefault(require("../services/billing.service"));
const billingController = {
    getPlans: async (req, res, next) => {
        try {
            const plans = await billing_service_1.default.getPlans();
            res.status(200).json((0, response_1.createResponse)(true, 'Plans fetched successfully', plans));
        }
        catch (error) {
            next(error);
        }
    },
    checkout: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const checkoutData = req.body;
            const result = await billing_service_1.default.checkout(userId, checkoutData);
            res.status(200).json((0, response_1.createResponse)(true, 'Checkout session created', result));
        }
        catch (error) {
            next(error);
        }
    },
    confirm: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const confirmData = req.body;
            const result = await billing_service_1.default.confirm(userId, confirmData);
            res.status(200).json((0, response_1.createResponse)(true, 'Payment confirmed and subscription updated', result));
        }
        catch (error) {
            next(error);
        }
    },
    getSubscription: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const subscription = await billing_service_1.default.getSubscription(userId);
            res.status(200).json((0, response_1.createResponse)(true, 'Subscription details fetched', subscription));
        }
        catch (error) {
            next(error);
        }
    },
    updateSubscription: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const updateData = req.body;
            const result = await billing_service_1.default.updateSubscription(userId, updateData);
            res.status(200).json((0, response_1.createResponse)(true, 'Subscription updated successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    redeemPromoCode: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const redeemData = req.body;
            const result = await billing_service_1.default.redeemPromoCode(userId, redeemData);
            res.status(200).json((0, response_1.createResponse)(true, 'Promo code redeemed successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getPayments: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const payments = await billing_service_1.default.getPayments(userId, limit, cursor);
            res.status(200).json((0, response_1.createResponse)(true, 'Payment history fetched', payments));
        }
        catch (error) {
            next(error);
        }
    },
    webhook: async (req, res, next) => {
        console.log('Webhook received:', req.body);
        res.status(200).json({ received: true });
    }
};
exports.default = billingController;
//# sourceMappingURL=billing.controller.js.map