"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleError = exports.AppError = void 0;
class AppError extends Error {
    constructor(statusCode, status, message) {
        super(message);
        this.statusCode = statusCode;
        this.status = status;
        this.statusCode = statusCode;
        this.status = status;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
const handleError = (err) => {
    const { statusCode = 500, status = 'error', message } = err;
    return {
        status,
        statusCode,
        message,
    };
};
exports.handleError = handleError;
//# sourceMappingURL=AppError.js.map