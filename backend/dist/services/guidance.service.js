"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const date_fns_tz_1 = require("date-fns-tz");
const guidanceService = {
    async getTodaysGuidance(userId) {
        const user = await prismaClient_1.default.user.findUnique({
            where: { id: userId },
            include: {
                profile: { select: { timezone: true } },
                subscriptions: {
                    where: { status: 'ACTIVE' },
                    select: { plan: { select: { name: true } } },
                    orderBy: { startedAt: 'desc' },
                    take: 1,
                },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'User not found');
        }
        const timezone = user.profile?.timezone || 'UTC';
        const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';
        const now = new Date();
        const zonedNow = (0, date_fns_tz_1.toZonedTime)(now, timezone);
        const guidance = await prismaClient_1.default.dailyGuidance.findFirst({
            where: {
                isActive: true,
                scheduledAt: { lte: zonedNow },
            },
            orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
            include: { audioMedia: { select: { url: true } } },
        });
        if (!guidance) {
            throw new AppError_1.AppError(404, 'error', 'No active guidance found.');
        }
        const hasAudio = !!guidance.audioMedia;
        const audioUrl = plan === 'PREMIUM' && guidance.audioMedia ? guidance.audioMedia.url : undefined;
        return {
            id: guidance.id,
            title: guidance.title,
            message: guidance.message,
            audioUrl,
            hasAudio,
            visibility: guidance.visibility,
            scheduledAt: guidance.scheduledAt,
        };
    },
    async getGuidanceArchive(userId, limit, cursor) {
        const user = await prismaClient_1.default.user.findUnique({
            where: { id: userId },
            include: {
                subscriptions: {
                    where: { status: 'ACTIVE' },
                    select: { plan: { select: { name: true } } },
                    orderBy: { startedAt: 'desc' },
                    take: 1,
                },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'User not found');
        }
        const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';
        const items = await prismaClient_1.default.dailyGuidance.findMany({
            where: {
                isActive: true,
                scheduledAt: { lte: new Date() },
            },
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
            include: { audioMedia: { select: { url: true } } },
        });
        const formattedItems = items.map(item => {
            const hasAudio = !!item.audioMedia;
            const audioUrl = plan === 'PREMIUM' && item.audioMedia ? item.audioMedia.url : undefined;
            return {
                id: item.id,
                title: item.title,
                message: item.message,
                hasAudio,
                audioUrl,
                visibility: item.visibility,
                scheduledAt: item.scheduledAt,
            };
        });
        const nextCursor = items.length === limit ? items[limit - 1].id : null;
        return {
            items: formattedItems,
            nextCursor,
        };
    },
    async createReceipt(userId, guidanceId, openedAt) {
        const receipt = await prismaClient_1.default.dailyGuidanceReceipt.upsert({
            where: {
                guidanceId_userId: {
                    guidanceId: guidanceId,
                    userId: userId,
                },
            },
            update: {
                openedAt: openedAt || new Date(),
            },
            create: {
                guidanceId: guidanceId,
                userId: userId,
                openedAt: openedAt || new Date(),
            },
        });
        return { success: true };
    },
};
exports.default = guidanceService;
//# sourceMappingURL=guidance.service.js.map