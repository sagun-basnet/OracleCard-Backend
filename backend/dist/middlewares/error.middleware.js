"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const AppError_1 = require("../utils/AppError");
const response_1 = require("../utils/response");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const logger_1 = require("../utils/logger");
const errorHandler = (err, _req, res, _next) => {
    logger_1.logger.error('Error:', err);
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json((0, response_1.createResponse)(false, 'Validation error', null, {
            details: err.issues.map(e => ({
                field: e.path.join('.'),
                message: e.message
            }))
        }));
    }
    if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
            return res.status(409).json((0, response_1.createResponse)(false, 'Resource already exists', null, {
                code: err.code,
                field: err.meta?.target
            }));
        }
        if (err.code === 'P2003') {
            return res.status(404).json((0, response_1.createResponse)(false, `Foreign key constraint failed on the fields: ${err.meta?.constraint}`, null, {
                code: err.code,
            }));
        }
    }
    if (err instanceof AppError_1.AppError) {
        return res.status(err.statusCode).json((0, response_1.createResponse)(false, err.message, null, {
            code: err.status
        }));
    }
    return res.status(500).json((0, response_1.createResponse)(false, 'Internal server error', null, {
        message: process.env.NODE_ENV === 'development' ? err.message : undefined,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    }));
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=error.middleware.js.map