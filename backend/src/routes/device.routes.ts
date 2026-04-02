import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { registerDeviceSchema, unregisterDeviceSchema } from '../validations/device.schema';
import deviceController from '../controllers/device.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.post('/register', validate(registerDeviceSchema), deviceController.registerDevice);
router.post('/unregister', validate(unregisterDeviceSchema), deviceController.unregisterDevice);

export default router;
