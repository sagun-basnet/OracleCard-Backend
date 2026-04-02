import { Router } from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  previewTargetsSchema,
  sendNotificationSchema,
} from '../validations/notifications.schema';
import notificationsController from '../controllers/notifications.controller';

const router = Router();

// User-facing routes
router.get('/', authMiddleware, notificationsController.getNotifications);
router.post('/:id/open', authMiddleware, notificationsController.openNotification);

// Admin routes
const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);

adminRouter.post(
  '/preview-targets',
  validate(previewTargetsSchema),
  notificationsController.previewTargets
);
adminRouter.post(
  '/send',
  validate(sendNotificationSchema),
  notificationsController.sendNotification
);
adminRouter.get('/jobs/:jobId', notificationsController.getJobStatus);

router.use('/admin', adminRouter);

export default router;
