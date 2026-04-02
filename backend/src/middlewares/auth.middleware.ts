import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import  Prisma  from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { createResponse } from '../utils/response';

export interface AuthRequest extends Request {
    user?: any;
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return next(new AppError(401, 'error', 'Authentication required'));
        }

        if (!process.env.JWT_SECRET) {
            return next(new AppError(500, 'error', 'JWT secret not configured'));
        }

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET);
        const user = await Prisma.user.findUnique({
            where: { id: parseInt(decoded.id) } // Parse as regular integer
        });

        if (!user) {
            return next(new AppError(401, 'error', 'User not found'));
        }


        // if(user.status === UserStatus.SUSPENDED || user.status === UserStatus.BANNED) {
        //     return res.status(403).json({ message: 'User account is suspended or banned' });
        // }


        req.user = user;
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new AppError(401, 'error', 'Invalid token'));
        }
        next(error);
    }
};

export const adminMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        if (req.user.role !== 'ADMIN') {
            return next(new AppError(403, 'error', 'Admin access required'));
        }
        next();
    } catch (error) {
        next(error);
    }
};
