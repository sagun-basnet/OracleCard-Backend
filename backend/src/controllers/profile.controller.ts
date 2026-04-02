import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import profileService from '../services/profile.service';
import { CreateProfileInput, UpdateProfileInput } from '../validations/profile.schema';

const profileController = {
  createOrUpdateProfile: async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const profileData: CreateProfileInput = req.body;
      const profile = await profileService.createOrUpdateProfile(userId, profileData);

      res.status(200).json(createResponse(true, 'Profile created/updated successfully', profile));
    } catch (error) {
      next(error);
    }
  },

  updateProfile: async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const updateData: UpdateProfileInput = req.body;
      const profile = await profileService.updateProfile(userId, updateData);

      res.status(200).json(createResponse(true, 'Profile updated successfully', profile));
    } catch (error) {
      next(error);
    }
  },

  getProfile: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const profile = await profileService.getProfile(userId);

      res.status(200).json(createResponse(true, 'Profile fetched successfully', profile));
    } catch (error) {
      next(error);
    }
  },
};

export default profileController;
