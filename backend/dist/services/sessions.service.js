"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const date_fns_tz_1 = require("date-fns-tz");
const sessionsService = {
    async getUpcomingSessions(userId, from, to, limit) {
        const user = await prismaClient_1.default.user.findUnique({
            where: { id: userId },
            include: {
                profile: { select: { timezone: true } },
                groupAttendances: { select: { sessionId: true } },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'User not found');
        }
        const timezone = user.profile?.timezone || 'UTC';
        const now = new Date();
        const zonedNow = (0, date_fns_tz_1.toZonedTime)(now, timezone);
        const sessions = await prismaClient_1.default.groupSession.findMany({
            where: {
                startTime: {
                    gte: from,
                    lte: to,
                },
            },
            take: limit,
            orderBy: { startTime: 'asc' },
        });
        const rsvpSessionIds = new Set(user.groupAttendances.map(att => att.sessionId));
        const formattedSessions = sessions.map(session => {
            const canJoin = zonedNow >= session.startTime && zonedNow <= session.endTime;
            return {
                ...session,
                rsvp: rsvpSessionIds.has(session.id),
                canJoin,
            };
        });
        return { items: formattedSessions };
    },
    async rsvp(userId, sessionId) {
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
        const session = await prismaClient_1.default.groupSession.findUnique({
            where: { id: sessionId },
        });
        if (!session) {
            throw new AppError_1.AppError(404, 'error', 'Session not found');
        }
        if (session.isPremiumOnly && plan !== 'PREMIUM') {
            throw new AppError_1.AppError(403, 'error', 'This session is for PREMIUM users only.');
        }
        await prismaClient_1.default.groupSessionAttendance.upsert({
            where: {
                sessionId_userId: {
                    sessionId: sessionId,
                    userId: userId,
                },
            },
            update: {},
            create: {
                sessionId: sessionId,
                userId: userId,
            },
        });
        return { success: true, rsvp: true };
    },
    async cancelRsvp(userId, sessionId) {
        await prismaClient_1.default.groupSessionAttendance.deleteMany({
            where: {
                sessionId: sessionId,
                userId: userId,
            },
        });
        return { success: true };
    },
    async getJoinLink(userId, sessionId) {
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
        const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';
        const session = await prismaClient_1.default.groupSession.findUnique({
            where: { id: sessionId },
        });
        if (!session) {
            throw new AppError_1.AppError(404, 'error', 'Session not found');
        }
        if (session.isPremiumOnly && plan !== 'PREMIUM') {
            throw new AppError_1.AppError(403, 'error', 'This session is for PREMIUM users only.');
        }
        const attendance = await prismaClient_1.default.groupSessionAttendance.findFirst({
            where: {
                sessionId: sessionId,
                userId: userId,
            },
        });
        if (!attendance) {
            throw new AppError_1.AppError(403, 'error', 'You have not RSVPd for this session.');
        }
        const timezone = user.profile?.timezone || 'UTC';
        const now = new Date();
        const zonedNow = (0, date_fns_tz_1.toZonedTime)(now, timezone);
        const startTimeMinus5 = new Date(session.startTime.getTime() - 5 * 60 * 1000);
        if (zonedNow < startTimeMinus5 || zonedNow > session.endTime) {
            throw new AppError_1.AppError(403, 'error', 'You can only join this session within 5 minutes of the start time and before the end time.');
        }
        return {
            joinUrl: session.zoomUrl,
            session: {
                id: session.id,
                title: session.title,
                startTime: session.startTime,
                endTime: session.endTime,
            },
        };
    },
    async getPastSessions(userId, limit, cursor) {
        const user = await prismaClient_1.default.user.findUnique({
            where: { id: userId },
            include: {
                groupAttendances: { select: { sessionId: true, joinedAt: true } },
            },
        });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'User not found');
        }
        const now = new Date();
        const sessions = await prismaClient_1.default.groupSession.findMany({
            where: {
                endTime: { lt: now },
            },
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: { endTime: 'desc' },
        });
        const attendedSessionIds = new Set(user.groupAttendances.filter(att => att.joinedAt).map(att => att.sessionId));
        const formattedSessions = sessions.map(session => ({
            ...session,
            attended: attendedSessionIds.has(session.id),
        }));
        const nextCursor = sessions.length === limit ? sessions[limit - 1].id : null;
        return { items: formattedSessions, nextCursor };
    },
};
exports.default = sessionsService;
//# sourceMappingURL=sessions.service.js.map