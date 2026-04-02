"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const auth_service_1 = __importDefault(require("../services/auth.service"));
const AppError_1 = require("../utils/AppError");
const authControllers = {
    signin: async (req, res, next) => {
        try {
            const { email, password } = req.body;
            const { user, token } = await auth_service_1.default.signin(email, password);
            res.status(200).json((0, response_1.createResponse)(true, "Login successful", { user, token }));
        }
        catch (error) {
            next(error);
        }
    },
    signup: async (req, res, next) => {
        try {
            const { email, password, name } = req.body;
            const { user, token } = await auth_service_1.default.signup(email, password, name);
            res.status(201).json((0, response_1.createResponse)(true, "Registration successful", { user, token }));
        }
        catch (error) {
            if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
                next(new AppError_1.AppError(400, 'error', "Email already exists"));
            }
            else {
                next(error);
            }
        }
    },
    requestReset: async (req, res, next) => {
        try {
            const { email } = req.body;
            const message = await auth_service_1.default.requestReset(email);
            res.status(200).json((0, response_1.createResponse)(true, message));
        }
        catch (error) {
            next(error);
        }
    },
    resetPasswordWithOtp: async (req, res, next) => {
        try {
            const { email, otp, newPassword, newPasswordConfirm } = req.body;
            const { user, token: jwtToken } = await auth_service_1.default.resetPasswordWithOtp(email, otp, newPassword, newPasswordConfirm);
            res.status(200).json((0, response_1.createResponse)(true, 'Password reset successfully', { user, token: jwtToken }));
        }
        catch (error) {
            next(error);
        }
    }
};
exports.default = authControllers;
//# sourceMappingURL=auth.controller.js.map