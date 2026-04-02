import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import meditationsService from '../services/meditations.service';

const meditationsController = {
  getMeditations: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;
      const q = req.query.q as string | undefined;
      const visibility = req.query.visibility as string | undefined;

      const meditations = await meditationsService.getMeditations(userId, limit, cursor, q, visibility);

      res.status(200).json(createResponse(true, 'Meditations fetched successfully', meditations));
    } catch (error) {
      next(error);
    }
  },

  getMeditation: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const meditationId = parseInt(req.params.id);
      const meditation = await meditationsService.getMeditation(userId, meditationId);

      res.status(200).json(createResponse(true, 'Meditation fetched successfully', meditation));
    } catch (error) {
      next(error);
    }
  },

  getMeditationDownloadUrl: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const meditationId = parseInt(req.params.id);
      const downloadUrl = await meditationsService.getMeditationDownloadUrl(userId, meditationId);

      res.status(200).json(createResponse(true, 'Download URL fetched successfully', downloadUrl));
    } catch (error) {
      next(error);
    }
  },
};

export default meditationsController;
