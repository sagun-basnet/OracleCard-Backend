"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminMiddleware = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return next(new AppError_1.AppError(401, 'error', 'Authentication required'));
        }
        if (!process.env.JWT_SECRET) {
            return next(new AppError_1.AppError(500, 'error', 'JWT secret not configured'));
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const user = await prismaClient_1.default.user.findUnique({
            where: { id: parseInt(decoded.id) }
        });
        if (!user) {
            return next(new AppError_1.AppError(401, 'error', 'User not found'));
        }
        req.user = user;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            return next(new AppError_1.AppError(401, 'error', 'Invalid token'));
        }
        next(error);
    }
};
exports.authMiddleware = authMiddleware;
const adminMiddleware = async (req, res, next) => {
    try {
        if (req.user.role !== 'ADMIN') {
            return next(new AppError_1.AppError(403, 'error', 'Admin access required'));
        }
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.adminMiddleware = adminMiddleware;
//# sourceMappingURL=auth.middleware.js.map