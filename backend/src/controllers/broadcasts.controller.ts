import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import broadcastsService from '../services/broadcasts.service';

const broadcastsController = {
  getBroadcasts: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;
      const from = req.query.from ? new Date(req.query.from as string) : undefined;
      const to = req.query.to ? new Date(req.query.to as string) : undefined;
      const type = req.query.type as string | undefined;

      const broadcasts = await broadcastsService.getBroadcasts(userId, limit, cursor, from, to, type);

      res.status(200).json(createResponse(true, 'Broadcasts fetched successfully', broadcasts));
    } catch (error) {
      next(error);
    }
  },

  getBroadcast: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const broadcastId = parseInt(req.params.id);
      const broadcast = await broadcastsService.getBroadcast(broadcastId);

      res.status(200).json(createResponse(true, 'Broadcast fetched successfully', broadcast));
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

      const broadcastId = parseInt(req.params.id);
      const { openedAt } = req.body;

      const result = await broadcastsService.createReceipt(userId, broadcastId, openedAt);

      res.status(200).json(createResponse(true, 'Receipt created successfully', result));
    } catch (error) {
      next(error);
    }
  },
};

export default broadcastsController;
