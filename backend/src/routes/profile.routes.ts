import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createProfileSchema, updateProfileSchema } from '../validations/profile.schema';
import profileController from '../controllers/profile.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.route('/')
  .post(validate(createProfileSchema), profileController.createOrUpdateProfile)
  .get(profileController.getProfile)
  .patch(validate(updateProfileSchema), profileController.updateProfile);

export default router;
