import { Router } from 'express';
import authRoutes from './auth.routes';
import profileRoutes from './profile.routes';
import deviceRoutes from './device.routes';
import oracleRoutes from './oracle.routes';
import journalRoutes from './journal.routes';
import guidanceRoutes from './guidance.routes';
import meditationRoutes from './meditations.routes';
import sessionRoutes from './sessions.routes';
import broadcastRoutes from './broadcasts.routes';
import billingRoutes from './billing.routes';
import notificationRoutes from './notifications.routes';
import adminRoutes from './admin.routes';
import { adminMiddleware, AuthRequest, authMiddleware } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';

const router = Router();

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/device', deviceRoutes);
router.use('/oracle', oracleRoutes);
router.use('/journal', journalRoutes);
router.use('/guidance', guidanceRoutes);
router.use('/meditations', meditationRoutes);
router.use('/sessions', sessionRoutes);
router.use('/broadcasts', broadcastRoutes);
router.use('/billing', billingRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

export default router;
