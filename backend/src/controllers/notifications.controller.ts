import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import notificationsService from '../services/notifications.service';
import { PreviewTargetsInput, SendNotificationInput } from '../validations/notifications.schema';

const notificationsController = {
  getNotifications: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;

      const notifications = await notificationsService.getNotifications(userId, limit, cursor);
      res.status(200).json(createResponse(true, 'Notifications fetched successfully', notifications));
    } catch (error) {
      next(error);
    }
  },

  openNotification: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return next(new Error('User ID not found in request'));
        }
        const notificationId = parseInt(req.params.id);
        const result = await notificationsService.openNotification(userId, notificationId);
        res.status(200).json(createResponse(true, 'Notification marked as read', result));
    } catch (error) {
        next(error);
    }
  },

  previewTargets: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const input: PreviewTargetsInput = req.body;
      const result = await notificationsService.previewTargets(input);
      res.status(200).json(createResponse(true, 'Target audience estimated', result));
    } catch (error) {
      next(error);
    }
  },

  sendNotification: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const input: SendNotificationInput = req.body;
      const result = await notificationsService.sendNotification(input);
      res.status(200).json(createResponse(true, 'Notification job created', result));
    } catch (error) {
      next(error);
    }
  },

  getJobStatus: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { jobId } = req.params;
      const result = await notificationsService.getJobStatus(jobId);
      res.status(200).json(createResponse(true, 'Job status fetched', result));
    } catch (error) {
      next(error);
    }
  },
};

export default notificationsController;
