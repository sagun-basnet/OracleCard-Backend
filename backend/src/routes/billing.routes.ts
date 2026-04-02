import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  checkoutSchema,
  confirmSchema,
  redeemSchema,
  updateSubscriptionSchema,
} from '../validations/billing.schema';
import billingController from '../controllers/billing.controller';

const router = Router();

// All billing routes require authentication
router.use(authMiddleware);

router.get('/plans', billingController.getPlans);
router.post('/checkout', validate(checkoutSchema), billingController.checkout);
router.post('/confirm', validate(confirmSchema), billingController.confirm);
router.get('/subscription', billingController.getSubscription);
router.patch('/subscription', validate(updateSubscriptionSchema), billingController.updateSubscription);
router.post('/redeem', validate(redeemSchema), billingController.redeemPromoCode);
router.get('/payments', billingController.getPayments);

// Webhook for payment provider
router.post('/webhook/:provider', billingController.webhook);

export default router;
