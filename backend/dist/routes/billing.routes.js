"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const billing_schema_1 = require("../validations/billing.schema");
const billing_controller_1 = __importDefault(require("../controllers/billing.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/plans', billing_controller_1.default.getPlans);
router.post('/checkout', (0, validate_middleware_1.validate)(billing_schema_1.checkoutSchema), billing_controller_1.default.checkout);
router.post('/confirm', (0, validate_middleware_1.validate)(billing_schema_1.confirmSchema), billing_controller_1.default.confirm);
router.get('/subscription', billing_controller_1.default.getSubscription);
router.patch('/subscription', (0, validate_middleware_1.validate)(billing_schema_1.updateSubscriptionSchema), billing_controller_1.default.updateSubscription);
router.post('/redeem', (0, validate_middleware_1.validate)(billing_schema_1.redeemSchema), billing_controller_1.default.redeemPromoCode);
router.get('/payments', billing_controller_1.default.getPayments);
router.post('/webhook/:provider', billing_controller_1.default.webhook);
exports.default = router;
//# sourceMappingURL=billing.routes.js.map