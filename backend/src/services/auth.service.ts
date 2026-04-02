import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Prisma from '../utils/prismaClient';
import { LoginInput, RegistrationInput, RequestResetInput, ResetPasswordInput } from '../validations/auth.schema';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import sendEmail from '../utils/email';
import crypto from 'crypto';

const hashPassword = (password: string): string => {
    const salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
};

const generateJWTToken = (user: any): string => {
    if (!process.env.JWT_SECRET) {
        throw new AppError(500, 'error', 'JWT secret not configured');
    }
    return jwt.sign(
        {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '30d',
        }
    );
};

const authService = {
    async signin(email: string, password: string) {
        const user = await Prisma.user.findFirst({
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
                    where: {
                        OR: [
                            { status: 'ACTIVE' },
                            { status: 'IN_TRIAL' }
                        ]
                    },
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
            throw new AppError(401, 'error', 'Invalid credentials');
        }

        logger.debug(`Attempting signin for user: ${email}`);
        logger.debug(`Provided password: ${password}`);
        logger.debug(`Stored password hash: ${user.passwordHash}`);

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

        if (!isPasswordValid) {
            logger.warn(`Password mismatch for user: ${email}`);
            throw new AppError(401, 'error', 'Invalid credentials');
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

    async signup(email: string, password: string, name?: string) {
        const user = await Prisma.user.create({
            data: {
                email,
                name,
                passwordHash: hashPassword(password)
            }
        });

        await Prisma.profile.create({
            data: {
                userId: user.id,
                bio: null,
                timezone: null,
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

    async requestReset(email: string) {
        const user = await Prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new AppError(404, 'error', 'There is no user with that email address.');
        }

        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const passwordResetOtp = crypto.createHash('sha256').update(otp).digest('hex');
        const passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await Prisma.user.update({
            where: { id: user.id },
            data: {
                passwordResetOtp,
                passwordResetExpires,
            },
        });

        const message = `Your password reset OTP is: ${otp}.
        It is valid for 10 minutes. If you didn't request a password reset, please ignore this email.`;

        if (process.env.NODE_ENV === 'development') {
            return `OTP sent to email! For development, OTP is: ${otp}`;
        }
        try {
            await sendEmail({
                email: user.email,
                subject: 'Your password reset OTP (valid for 10 min)',
                message,
            });
            return 'OTP sent to email!';
        } catch (err) {
            await Prisma.user.update({
                where: { id: user.id },
                data: {
                    passwordResetOtp: null,
                    passwordResetExpires: null,
                },
            });
            throw new AppError(500, 'error', 'There was an error sending the email. Try again later!');
        }
    },

    async resetPasswordWithOtp(email: string, otp: string, newPassword: string, newPasswordConfirm: string) {
        // 1) Get user based on the OTP and email
        const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

        const user = await Prisma.user.findFirst({
            where: {
                email: email,
                passwordResetOtp: hashedOtp,
                passwordResetExpires: { gt: new Date() },
            },
        });

        // 2) If OTP hasn't expired, and there is user, set the new password
        if (!user) {
            throw new AppError(400, 'error', 'OTP is invalid or has expired');
        }

        if (newPassword !== newPasswordConfirm) {
            throw new AppError(400, 'error', 'Passwords do not match');
        }

        await Prisma.user.update({
            where: { id: user.id },
            data: {
                passwordHash: hashPassword(newPassword),
                passwordResetOtp: null,
                passwordResetExpires: null,
            },
        });

        // 3) Log the user in, send JWT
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

export default authService;
