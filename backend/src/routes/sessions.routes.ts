import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import sessionsController from '../controllers/sessions.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.get('/', sessionsController.getUpcomingSessions);
router.post('/:id/rsvp', sessionsController.rsvp);
router.post('/:id/cancel-rsvp', sessionsController.cancelRsvp);
router.get('/:id/join', sessionsController.getJoinLink);
router.get('/past', sessionsController.getPastSessions);

export default router;
