import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import meditationsController from '../controllers/meditations.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.get('/', meditationsController.getMeditations);
router.get('/:id', meditationsController.getMeditation);
router.post('/:id/download', meditationsController.getMeditationDownloadUrl);

export default router;
