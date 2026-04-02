import { Router } from 'express';
import  authController  from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { loginSchema, registerSchema, requestResetSchema, resetPasswordSchema } from '../validations/auth.schema';

const router = Router();

router.post('/signup', validate(registerSchema), authController.signup);
router.post('/signin', validate(loginSchema), authController.signin);
router.post('/request-reset', validate(requestResetSchema), authController.requestReset);
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPasswordWithOtp);

export default router;
