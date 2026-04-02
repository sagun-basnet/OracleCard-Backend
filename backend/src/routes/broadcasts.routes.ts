import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import broadcastsController from '../controllers/broadcasts.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.get('/', broadcastsController.getBroadcasts);
router.get('/:id', broadcastsController.getBroadcast);
router.post('/:id/receipt', broadcastsController.createReceipt);

export default router;
