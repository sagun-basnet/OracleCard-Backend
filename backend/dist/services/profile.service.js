"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const profileService = {
    async createOrUpdateProfile(userId, profileData) {
        const { timezone, bio } = profileData;
        const profile = await prismaClient_1.default.profile.upsert({
            where: { userId: userId },
            update: {
                timezone,
                bio,
            },
            create: {
                userId,
                timezone,
                bio,
            },
        });
        return profile;
    },
    async updateProfile(userId, updateData) {
        const { name, timezone, bio, pushEnabled } = updateData;
        if (name !== undefined) {
            await prismaClient_1.default.user.update({
                where: { id: userId },
                data: { name },
            });
        }
        const profile = await prismaClient_1.default.profile.update({
            where: { userId: userId },
            data: {
                timezone,
                bio,
                pushEnabled,
            },
        });
        return profile;
    },
    async getProfile(userId) {
        const profile = await prismaClient_1.default.profile.findUnique({
            where: { userId: userId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            },
        });
        if (!profile) {
            throw new AppError_1.AppError(404, 'error', 'Profile not found');
        }
        return profile;
    },
};
exports.default = profileService;
//# sourceMappingURL=profile.service.js.map