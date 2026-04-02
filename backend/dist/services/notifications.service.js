"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const fcm_service_1 = __importDefault(require("./fcm.service"));
const notificationsService = {
    async getNotifications(userId, limit, cursor) {
        const notifications = await prismaClient_1.default.notification.findMany({
            where: { userId },
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: { sentAt: 'desc' },
        });
        const unreadCount = await prismaClient_1.default.notification.count({
            where: { userId, openedAt: null },
        });
        const nextCursor = notifications.length === limit ? notifications[limit - 1].id : null;
        return { items: notifications, nextCursor, unreadCount };
    },
    async openNotification(userId, notificationId) {
        const notification = await prismaClient_1.default.notification.findFirst({
            where: { id: notificationId, userId },
        });
        if (!notification) {
            throw new AppError_1.AppError(404, 'error', 'Notification not found');
        }
        if (notification.openedAt) {
            return { success: true };
        }
        await prismaClient_1.default.notification.update({
            where: { id: notificationId },
            data: { openedAt: new Date() },
        });
        return { success: true };
    },
    async previewTargets(input) {
        const where = {};
        if (input.segment === 'FREE') {
            where.subscriptions = { none: { status: 'ACTIVE' } };
        }
        else if (input.segment === 'PREMIUM') {
            where.subscriptions = { some: { status: 'ACTIVE' } };
        }
        if (input.filters?.hasDevice) {
            where.deviceTokens = { some: {} };
        }
        const estimatedUsers = await prismaClient_1.default.user.count({ where });
        return { estimatedUsers };
    },
    async sendNotification(input) {
        const where = {};
        if (input.segment === 'FREE') {
            where.subscriptions = { none: { status: 'ACTIVE' } };
        }
        else if (input.segment === 'PREMIUM') {
            where.subscriptions = { some: { status: 'ACTIVE' } };
        }
        const users = await prismaClient_1.default.user.findMany({ where, include: { deviceTokens: true } });
        for (const user of users) {
            if (input.channels?.includes('INAPP')) {
                await prismaClient_1.default.notification.create({
                    data: {
                        userId: user.id,
                        type: 'INAPP',
                        title: input.title,
                        body: input.body,
                    },
                });
            }
            if (input.channels?.includes('PUSH')) {
                for (const deviceToken of user.deviceTokens) {
                    await fcm_service_1.default.sendPushNotification(deviceToken.token, input.title, input.body);
                }
            }
        }
        const jobId = `notif_${new Date().toISOString()}`;
        console.log(`Notification job created: ${jobId}`, input);
        return { jobId, scheduled: !!input.scheduleAt };
    },
    async getJobStatus(jobId) {
        return {
            jobId,
            state: 'QUEUED',
            sent: 0,
            failed: 0,
        };
    },
};
exports.default = notificationsService;
//# sourceMappingURL=notifications.service.js.map