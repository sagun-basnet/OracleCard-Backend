import { Request, Response, NextFunction } from "express";
import { LoginInput, RegistrationInput, RequestResetInput, ResetPasswordInput } from '../validations/auth.schema';
import { createResponse } from '../utils/response';
import authService from '../services/auth.service';
import { AppError } from '../utils/AppError';

const authControllers = {
    signin: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password }: LoginInput = req.body;
            const { user, token } = await authService.signin(email, password);

            res.status(200).json(createResponse(true, "Login successful", { user, token }));

        } catch (error) {
            next(error);
        }
    },

    signup: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password, name }: RegistrationInput = req.body;
            const { user, token } = await authService.signup(email, password, name);

            res.status(201).json(createResponse(true, "Registration successful", { user, token }));

        } catch (error) {
            if (typeof error === 'object' && error !== null && 'code' in error && (error as any).code === 'P2002') {
                next(new AppError(400, 'error', "Email already exists"));
            } else {
                next(error);
            }
        }
    },

    requestReset: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email }: RequestResetInput = req.body;
            const message = await authService.requestReset(email);

            res.status(200).json(createResponse(true, message));
        } catch (error) {
            next(error);
        }
    },

    resetPasswordWithOtp: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, otp, newPassword, newPasswordConfirm }: ResetPasswordInput = req.body;

            const { user, token: jwtToken } = await authService.resetPasswordWithOtp(email, otp, newPassword, newPasswordConfirm);

            res.status(200).json(createResponse(true, 'Password reset successfully', { user, token: jwtToken }));
        } catch (error) {
            next(error);
        }
    }
};

export default authControllers;
