import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import guidanceController from '../controllers/guidance.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.get('/today', guidanceController.getTodaysGuidance);
router.get('/', guidanceController.getGuidanceArchive);
router.post('/:id/receipt', guidanceController.createReceipt);

export default router;
