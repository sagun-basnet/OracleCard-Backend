import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import guidanceService from '../services/guidance.service';

const guidanceController = {
  getTodaysGuidance: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const guidance = await guidanceService.getTodaysGuidance(userId);

      res.status(200).json(createResponse(true, 'Todays guidance fetched successfully', guidance));
    } catch (error) {
      next(error);
    }
  },

  getGuidanceArchive: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;

      const archive = await guidanceService.getGuidanceArchive(userId, limit, cursor);

      res.status(200).json(createResponse(true, 'Guidance archive fetched successfully', archive));
    } catch (error) {
      next(error);
    }
  },

  createReceipt: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const guidanceId = parseInt(req.params.id);
      const { openedAt } = req.body;

      const result = await guidanceService.createReceipt(userId, guidanceId, openedAt);

      res.status(200).json(createResponse(true, 'Receipt created successfully', result));
    } catch (error) {
      next(error);
    }
  },
};

export default guidanceController;
