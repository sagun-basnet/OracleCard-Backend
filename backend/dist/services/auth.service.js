"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const logger_1 = require("../utils/logger");
const email_1 = __importDefault(require("../utils/email"));
const crypto_1 = __importDefault(require("crypto"));
const hashPassword = (password) => {
    const salt = bcryptjs_1.default.genSaltSync(10);
    return bcryptjs_1.default.hashSync(password, salt);
};
const generateJWTToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new AppError_1.AppError(500, 'error', 'JWT secret not configured');
    }
    return jsonwebtoken_1.default.sign({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};
const authService = {
    async signin(email, password) {
        const user = await prismaClient_1.default.user.findFirst({
            where: {
                email: email,
            },
            include: {
                profile: {
                    select: {
                        timezone: true,
                    },
                },
                subscriptions: {
                    where: { status: 'ACTIVE' },
                    select: {
                        plan: {
                            select: {
                                name: true,
                            },
                        },
                    },
                    orderBy: { startedAt: 'desc' },
                    take: 1,
                },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(401, 'error', 'Invalid credentials');
        }
        logger_1.logger.debug(`Attempting signin for user: ${email}`);
        logger_1.logger.debug(`Provided password: ${password}`);
        logger_1.logger.debug(`Stored password hash: ${user.passwordHash}`);
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            logger_1.logger.warn(`Password mismatch for user: ${email}`);
            throw new AppError_1.AppError(401, 'error', 'Invalid credentials');
        }
        const { passwordHash, profile, subscriptions, ...userWithoutHash } = user;
        const userResponse = {
            ...userWithoutHash,
            timezone: profile?.timezone || null,
            plan: subscriptions && subscriptions.length > 0 ? subscriptions[0].plan.name : 'FREE',
        };
        return {
            user: userResponse,
            token: generateJWTToken({
                ...user,
                id: user.id,
            }),
        };
    },
    async signup(email, password, name) {
        const user = await prismaClient_1.default.user.create({
            data: {
                email,
                name,
                passwordHash: hashPassword(password)
            }
        });
        const { passwordHash, ...userWithoutHash } = user;
        return {
            user: userWithoutHash,
            token: generateJWTToken({
                ...user,
                id: user.id,
            }),
        };
    },
    async requestReset(email) {
        const user = await prismaClient_1.default.user.findUnique({
            where: { email },
        });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'There is no user with that email address.');
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const passwordResetOtp = crypto_1.default.createHash('sha256').update(otp).digest('hex');
        const passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
        await prismaClient_1.default.user.update({
            where: { id: user.id },
            data: {
                passwordResetOtp,
                passwordResetExpires,
            },
        });
        const message = `Your password reset OTP is: ${otp}.
        It is valid for 10 minutes. If you didn't request a password reset, please ignore this email.`;
        try {
            await (0, email_1.default)({
                email: user.email,
                subject: 'Your password reset OTP (valid for 10 min)',
                message,
            });
            return 'OTP sent to email!';
        }
        catch (err) {
            await prismaClient_1.default.user.update({
                where: { id: user.id },
                data: {
                    passwordResetOtp: null,
                    passwordResetExpires: null,
                },
            });
            throw new AppError_1.AppError(500, 'error', 'There was an error sending the email. Try again later!');
        }
    },
    async resetPasswordWithOtp(email, otp, newPassword, newPasswordConfirm) {
        const hashedOtp = crypto_1.default.createHash('sha256').update(otp).digest('hex');
        const user = await prismaClient_1.default.user.findFirst({
            where: {
                email: email,
                passwordResetOtp: hashedOtp,
                passwordResetExpires: { gt: new Date() },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(400, 'error', 'OTP is invalid or has expired');
        }
        if (newPassword !== newPasswordConfirm) {
            throw new AppError_1.AppError(400, 'error', 'Passwords do not match');
        }
        await prismaClient_1.default.user.update({
            where: { id: user.id },
            data: {
                passwordHash: hashPassword(newPassword),
                passwordResetOtp: null,
                passwordResetExpires: null,
            },
        });
        const { passwordHash, ...userWithoutHash } = user;
        return {
            user: userWithoutHash,
            token: generateJWTToken({
                ...user,
                id: user.id,
            }),
        };
    },
};
exports.default = authService;
//# sourceMappingURL=auth.service.js.map