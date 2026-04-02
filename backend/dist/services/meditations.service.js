"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const meditationsService = {
    async getMeditations(userId, limit, cursor, q, visibility) {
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
        const where = {
            isActive: true,
        };
        if (q) {
            where.title = { contains: q };
        }
        if (visibility) {
            where.visibility = visibility;
        }
        const items = await prismaClient_1.default.meditation.findMany({
            where,
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: { id: 'desc' },
            include: { media: { select: { durationSec: true } } },
        });
        const formattedItems = items.map((item) => {
            const locked = plan === 'FREE' && item.visibility === 'PREMIUM';
            return {
                id: item.id,
                title: item.title,
                durationSec: item.media?.durationSec || 0,
                visibility: item.visibility,
                locked,
            };
        });
        const nextCursor = items.length === limit ? items[limit - 1].id : null;
        return {
            items: formattedItems,
            nextCursor,
        };
    },
    async getMeditation(userId, meditationId) {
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
        const meditation = await prismaClient_1.default.meditation.findUnique({
            where: { id: meditationId },
            include: { media: true },
        });
        if (!meditation) {
            throw new AppError_1.AppError(404, 'error', 'Meditation not found');
        }
        const locked = plan === 'FREE' && meditation.visibility === 'PREMIUM';
        if (locked) {
            return {
                id: meditation.id,
                title: meditation.title,
                description: meditation.description,
                durationSec: meditation.media?.durationSec || 0,
                visibility: meditation.visibility,
                locked: true,
                isDownloadable: false,
            };
        }
        return {
            id: meditation.id,
            title: meditation.title,
            description: meditation.description,
            durationSec: meditation.media?.durationSec || 0,
            visibility: meditation.visibility,
            isDownloadable: meditation.isDownloadable,
            media: {
                type: meditation.media?.type,
                streamUrl: meditation.media?.url,
            },
        };
    },
    async getMeditationDownloadUrl(userId, meditationId) {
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
        if (plan !== 'PREMIUM') {
            throw new AppError_1.AppError(403, 'error', 'Only PREMIUM users can download meditations.');
        }
        const meditation = await prismaClient_1.default.meditation.findUnique({
            where: { id: meditationId },
            include: { media: true },
        });
        if (!meditation) {
            throw new AppError_1.AppError(404, 'error', 'Meditation not found');
        }
        if (!meditation.isDownloadable) {
            throw new AppError_1.AppError(409, 'error', 'This meditation is not available for download.');
        }
        if (!meditation.media) {
            throw new AppError_1.AppError(404, 'error', 'No media found for this meditation.');
        }
        return { downloadUrl: meditation.media.url };
    },
};
exports.default = meditationsService;
//# sourceMappingURL=meditations.service.js.map