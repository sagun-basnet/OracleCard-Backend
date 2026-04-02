import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import deviceService from '../services/device.service';
import { RegisterDeviceInput, UnregisterDeviceInput } from '../validations/device.schema';

const deviceController = {
  registerDevice: async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const deviceData: RegisterDeviceInput = req.body;
      const device = await deviceService.registerDevice(userId, deviceData);

      res.status(200).json(createResponse(true, 'Device registered successfully', device));
    } catch (error) {
      next(error);
    }
  },

  unregisterDevice: async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const { token }: UnregisterDeviceInput = req.body;
      const result = await deviceService.unregisterDevice(userId, token);

      res.status(200).json(createResponse(true, result.message));
    } catch (error) {
      next(error);
    }
  },
};

export default deviceController;
