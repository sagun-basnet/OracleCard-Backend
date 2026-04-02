import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import oracleService from '../services/oracle.service';

const oracleController = {
  getPullStatus: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const pullStatus = await oracleService.getPullStatus(userId);

      res.status(200).json(createResponse(true, 'Pull status fetched successfully', pullStatus));
    } catch (error) {
      next(error);
    }
  },

  pullCard: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const pulledCard = await oracleService.pullCard(userId);

      res.status(200).json(createResponse(true, 'Card pulled successfully', pulledCard));
    } catch (error) {
      next(error);
    }
  },
};

export default oracleController;
