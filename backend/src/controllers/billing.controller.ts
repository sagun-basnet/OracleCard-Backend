import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import billingService from '../services/billing.service';
import { CheckoutInput, ConfirmInput, RedeemInput, UpdateSubscriptionInput } from '../validations/billing.schema';

const billingController = {
  getPlans: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const plans = await billingService.getPlans();
      res.status(200).json(createResponse(true, 'Plans fetched successfully', plans));
    } catch (error) {
      next(error);
    }
  },

  checkout: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const checkoutData: CheckoutInput = req.body;
      const result = await billingService.checkout(userId, checkoutData);
      res.status(200).json(createResponse(true, 'Checkout session created', result));
    } catch (error) {
      next(error);
    }
  },

  confirm: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const confirmData: ConfirmInput = req.body;
      const result = await billingService.confirm(userId, confirmData);
      res.status(200).json(createResponse(true, 'Payment confirmed and subscription updated', result));
    } catch (error) {
      next(error);
    }
  },

  getSubscription: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const subscription = await billingService.getSubscription(userId);
      res.status(200).json(createResponse(true, 'Subscription details fetched', subscription));
    } catch (error) {
      next(error);
    }
  },

  updateSubscription: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const updateData: UpdateSubscriptionInput = req.body;
      const result = await billingService.updateSubscription(userId, updateData);
      res.status(200).json(createResponse(true, 'Subscription updated successfully', result));
    } catch (error) {
      next(error);
    }
  },

  redeemPromoCode: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const redeemData: RedeemInput = req.body;
      const result = await billingService.redeemPromoCode(userId, redeemData);
      res.status(200).json(createResponse(true, 'Promo code redeemed successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getPayments: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;
      const payments = await billingService.getPayments(userId, limit, cursor);
      res.status(200).json(createResponse(true, 'Payment history fetched', payments));
    } catch (error) {
      next(error);
    }
  },

  webhook: async (req: AuthRequest, res: Response, next: NextFunction) => {
    // This is a placeholder for the webhook
    // In a real application, you would verify the webhook signature
    // and process the event.
    console.log('Webhook received:', req.body);
    res.status(200).json({ received: true });
  }
};

export default billingController;
