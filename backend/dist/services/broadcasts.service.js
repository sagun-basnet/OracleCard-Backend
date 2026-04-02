"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const date_fns_tz_1 = require("date-fns-tz");
const broadcastsService = {
    async getBroadcasts(userId, limit, cursor, from, to, type) {
        const user = await prismaClient_1.default.user.findUnique({
            where: { id: userId },
            include: {
                profile: { select: { timezone: true } },
                broadcastReceipts: { select: { broadcastId: true, openedAt: true } },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'User not found');
        }
        const timezone = user.profile?.timezone || 'UTC';
        const now = new Date();
        const zonedNow = (0, date_fns_tz_1.toZonedTime)(now, timezone);
        const where = {
            scheduledAt: { lte: zonedNow },
        };
        if (from) {
            where.scheduledAt = { ...where.scheduledAt, gte: from };
        }
        if (to) {
            where.scheduledAt = { ...where.scheduledAt, lte: to };
        }
        if (type) {
            where.type = type;
        }
        const broadcasts = await prismaClient_1.default.broadcast.findMany({
            where,
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
            include: { media: true },
        });
        const readBroadcastIds = new Set(user.broadcastReceipts.filter(r => r.openedAt).map(r => r.broadcastId));
        const formattedBroadcasts = broadcasts.map(broadcast => ({
            id: broadcast.id,
            title: broadcast.title,
            message: broadcast.message,
            type: broadcast.type,
            hasMedia: !!broadcast.mediaId,
            createdAt: broadcast.createdAt,
            unread: !readBroadcastIds.has(broadcast.id),
        }));
        const nextCursor = broadcasts.length === limit ? broadcasts[limit - 1].id : null;
        return { items: formattedBroadcasts, nextCursor };
    },
    async getBroadcast(broadcastId) {
        const broadcast = await prismaClient_1.default.broadcast.findUnique({
            where: { id: broadcastId },
            include: { media: true },
        });
        if (!broadcast) {
            throw new AppError_1.AppError(404, 'error', 'Broadcast not found');
        }
        return broadcast;
    },
    async createReceipt(userId, broadcastId, openedAt) {
        const receipt = await prismaClient_1.default.broadcastReceipt.upsert({
            where: {
                broadcastId_userId: {
                    broadcastId: broadcastId,
                    userId: userId,
                },
            },
            update: {
                openedAt: openedAt || new Date(),
            },
            create: {
                broadcastId: broadcastId,
                userId: userId,
                sentAt: new Date(),
                openedAt: openedAt || new Date(),
            },
        });
        return { success: true };
    },
};
exports.default = broadcastsService;
//# sourceMappingURL=broadcasts.service.js.map