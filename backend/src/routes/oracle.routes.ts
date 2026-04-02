import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import oracleController from '../controllers/oracle.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.get('/pull/today', oracleController.getPullStatus);
router.post('/pull', oracleController.pullCard);

export default router;
