import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import sessionsService from '../services/sessions.service';

const sessionsController = {
  getUpcomingSessions: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const from = req.query.from ? new Date(req.query.from as string) : new Date();
      const to = req.query.to ? new Date(req.query.to as string) : new Date(new Date().setDate(new Date().getDate() + 30));
      const limit = parseInt(req.query.limit as string) || 20;

      const sessions = await sessionsService.getUpcomingSessions(userId, from, to, limit);

      res.status(200).json(createResponse(true, 'Upcoming sessions fetched successfully', sessions));
    } catch (error) {
      next(error);
    }
  },

  rsvp: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const sessionId = parseInt(req.params.id);
      const result = await sessionsService.rsvp(userId, sessionId);

      res.status(200).json(createResponse(true, 'RSVP successful', result));
    } catch (error) {
      next(error);
    }
  },

  cancelRsvp: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const sessionId = parseInt(req.params.id);
      const result = await sessionsService.cancelRsvp(userId, sessionId);

      res.status(200).json(createResponse(true, 'RSVP cancelled successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getJoinLink: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const sessionId = parseInt(req.params.id);
      const result = await sessionsService.getJoinLink(userId, sessionId);

      res.status(200).json(createResponse(true, 'Join link fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getPastSessions: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;

      const sessions = await sessionsService.getPastSessions(userId, limit, cursor);

      res.status(200).json(createResponse(true, 'Past sessions fetched successfully', sessions));
    } catch (error) {
      next(error);
    }
  },
};

export default sessionsController;
