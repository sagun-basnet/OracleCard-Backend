"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const auth_service_1 = __importDefault(require("./auth.service"));
const storage_1 = require("../utils/storage");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const adminService = {
    async signin(data) {
        const { email, password } = data;
        const user = await prismaClient_1.default.user.findFirst({
            where: {
                email,
                role: 'ADMIN',
            },
        });
        if (!user) {
            throw new AppError_1.AppError(401, 'error', 'Invalid credentials or not an admin');
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new AppError_1.AppError(401, 'error', 'Invalid credentials');
        }
        if (!process.env.JWT_SECRET) {
            throw new AppError_1.AppError(500, 'error', 'JWT secret not configured');
        }
        const token = jsonwebtoken_1.default.sign({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        }, process.env.JWT_SECRET, {
            expiresIn: '1d',
        });
        return { token, role: user.role };
    },
    async getUsers(query, page, limit) {
        const where = {};
        if (query) {
            where.OR = [
                { name: { contains: query } },
                { email: { contains: query } },
            ];
        }
        const users = await prismaClient_1.default.user.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            include: {
                subscriptions: {
                    where: { status: 'ACTIVE' },
                    include: { plan: true },
                    orderBy: { startedAt: 'desc' },
                    take: 1,
                },
                _count: {
                    select: { oraclePulls: true, journalEntries: true, userMeditationActivities: true },
                },
                sessions: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
        });
        const total = await prismaClient_1.default.user.count({ where });
        const items = users.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            plan: user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE',
            subscription: {
                status: user.subscriptions.length > 0 ? user.subscriptions[0].status : 'INACTIVE',
                nextBillingDate: user.subscriptions.length > 0 ? user.subscriptions[0].currentPeriodEnd.toISOString().split('T')[0] : null,
            },
            activity: {
                pulls: user._count.oraclePulls,
                journals: user._count.journalEntries,
                meditations: user._count.userMeditationActivities,
            },
            createdAt: user.createdAt,
            lastLoginAt: user.sessions.length > 0 ? user.sessions[0].createdAt : null,
        }));
        return { items, total };
    },
    async grantPromo(userId, data) {
        const { code } = data;
        const promoCode = await prismaClient_1.default.promoCode.findFirst({
            where: { code, isActive: true },
        });
        if (!promoCode) {
            throw new AppError_1.AppError(404, 'error', 'Promo code not found or is not active');
        }
        await prismaClient_1.default.promoRedemption.create({
            data: {
                promoId: promoCode.id,
                userId,
            },
        });
        return { applied: true };
    },
    async sendPasswordReset(userId) {
        const user = await prismaClient_1.default.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new AppError_1.AppError(404, 'error', 'User not found');
        }
        await auth_service_1.default.requestReset(user.email);
        return { success: true };
    },
    async createDeck(data) {
        return prismaClient_1.default.deck.create({ data });
    },
    async getDecks() {
        return prismaClient_1.default.deck.findMany();
    },
    async updateDeck(id, data) {
        return prismaClient_1.default.deck.update({ where: { id }, data });
    },
    async createCard(data, file) {
        let imageMediaId = null;
        if (file) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: 'IMAGE',
                    title: data.title || 'Card Image',
                    url: (0, storage_1.activeGetMediaUrl)(file.path),
                },
            });
            imageMediaId = media.id;
        }
        return prismaClient_1.default.card.create({
            data: {
                deckId: data.deckId,
                message: data.message,
                title: data.title,
                imageMediaId,
                visibility: data.visibility || 'FREE',
                isActive: data.isActive || true,
            },
        });
    },
    async uploadMedia(file) {
        if (!file) {
            throw new AppError_1.AppError(400, 'error', 'No file uploaded.');
        }
        const url = (0, storage_1.activeGetMediaUrl)(file.path);
        return { url };
    },
    async createGuidance(data, file) {
        let audioMediaId = null;
        if (file) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: 'AUDIO',
                    title: data.title,
                    url: (0, storage_1.activeGetMediaUrl)(file.path),
                },
            });
            audioMediaId = media.id;
        }
        return prismaClient_1.default.dailyGuidance.create({
            data: {
                title: data.title,
                message: data.message,
                audioMediaId,
                visibility: data.visibility || 'FREE',
                scheduledAt: data.scheduleAt ? new Date(data.scheduleAt) : null,
            },
        });
    },
    async getGuidance() {
        return prismaClient_1.default.dailyGuidance.findMany({
            include: { audioMedia: true },
            orderBy: { scheduledAt: 'desc' },
        });
    },
    async getGuidanceMetrics(id) {
        const delivered = await prismaClient_1.default.dailyGuidanceReceipt.count({
            where: { guidanceId: id },
        });
        const opened = await prismaClient_1.default.dailyGuidanceReceipt.count({
            where: { guidanceId: id, openedAt: { not: null } },
        });
        return { delivered, opened };
    },
    async updateGuidance(id, data) {
        let audioMediaId = undefined;
        if (data.audioUrl) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: 'AUDIO',
                    title: data.title || 'Guidance Audio',
                    url: (0, storage_1.activeGetMediaUrl)(data.audioUrl),
                },
            });
            audioMediaId = media.id;
        }
        return prismaClient_1.default.dailyGuidance.update({
            where: { id },
            data: {
                title: data.title,
                message: data.message,
                audioMediaId,
                visibility: data.visibility,
                scheduledAt: data.scheduleAt ? new Date(data.scheduleAt) : undefined,
            },
        });
    },
    async deleteGuidance(id) {
        return prismaClient_1.default.dailyGuidance.update({
            where: { id },
            data: { isActive: false },
        });
    },
    async createMeditation(data, file) {
        let mediaId = null;
        if (file) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: 'AUDIO',
                    title: data.title,
                    url: (0, storage_1.activeGetMediaUrl)(file.path),
                },
            });
            mediaId = media.id;
        }
        else if (data.audioUrl) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: 'AUDIO',
                    title: data.title,
                    url: (0, storage_1.activeGetMediaUrl)(data.audioUrl),
                },
            });
            mediaId = media.id;
        }
        if (!mediaId) {
            throw new AppError_1.AppError(400, 'error', 'Audio file or URL is required for meditation');
        }
        return prismaClient_1.default.meditation.create({
            data: {
                title: data.title,
                description: data.description,
                mediaId: mediaId,
                visibility: data.visibility || 'PREMIUM',
                isDownloadable: data.isDownloadable || false,
            },
        });
    },
    async getMeditations() {
        return prismaClient_1.default.meditation.findMany({
            include: { media: true },
        });
    },
    async updateMeditation(id, data) {
        let mediaId = undefined;
        if (data.audioUrl) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: 'AUDIO',
                    title: data.title || 'Meditation Audio',
                    url: (0, storage_1.activeGetMediaUrl)(data.audioUrl),
                },
            });
            mediaId = media.id;
        }
        return prismaClient_1.default.meditation.update({
            where: { id },
            data: {
                title: data.title,
                description: data.description,
                mediaId,
                visibility: data.visibility,
                isDownloadable: data.isDownloadable,
            },
        });
    },
    async deleteMeditation(id) {
        return prismaClient_1.default.meditation.update({
            where: { id },
            data: { isActive: false },
        });
    },
    async createBroadcast(data, file) {
        let mediaId = null;
        if (file) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: data.type === 'AUDIO' ? 'AUDIO' : data.type === 'VIDEO' ? 'VIDEO' : 'DOCUMENT',
                    title: data.title,
                    url: (0, storage_1.activeGetMediaUrl)(file.path),
                },
            });
            mediaId = media.id;
        }
        else if (data.mediaUrl) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: data.type === 'AUDIO' ? 'AUDIO' : data.type === 'VIDEO' ? 'VIDEO' : 'DOCUMENT',
                    title: data.title,
                    url: (0, storage_1.activeGetMediaUrl)(data.mediaUrl),
                },
            });
            mediaId = media.id;
        }
        return prismaClient_1.default.broadcast.create({
            data: {
                title: data.title,
                message: data.message,
                type: data.type || 'TEXT',
                mediaId,
                scheduledAt: data.scheduleAt ? new Date(data.scheduleAt) : null,
                audience: data.audience || 'ALL',
            },
        });
    },
    async getBroadcasts() {
        return prismaClient_1.default.broadcast.findMany({
            include: { media: true },
            orderBy: { scheduledAt: 'desc' },
        });
    },
    async updateBroadcast(id, data) {
        let mediaId = undefined;
        if (data.mediaUrl) {
            const media = await prismaClient_1.default.media.create({
                data: {
                    type: data.type === 'AUDIO' ? 'AUDIO' : data.type === 'VIDEO' ? 'VIDEO' : 'DOCUMENT',
                    title: data.title || 'Broadcast Media',
                    url: (0, storage_1.activeGetMediaUrl)(data.mediaUrl),
                },
            });
            mediaId = media.id;
        }
        return prismaClient_1.default.broadcast.update({
            where: { id },
            data: {
                title: data.title,
                message: data.message,
                type: data.type,
                mediaId,
                scheduledAt: data.scheduleAt ? new Date(data.scheduleAt) : undefined,
                audience: data.audience,
            },
        });
    },
    async deleteBroadcast(id) {
        const broadcast = await prismaClient_1.default.broadcast.findUnique({ where: { id } });
        if (!broadcast) {
            throw new AppError_1.AppError(404, 'error', 'Broadcast not found');
        }
        if (broadcast.scheduledAt && broadcast.scheduledAt <= new Date()) {
            throw new AppError_1.AppError(400, 'error', 'Cannot delete a broadcast that has already been sent.');
        }
        return prismaClient_1.default.broadcast.delete({ where: { id } });
    },
    async getBroadcastMetrics(id) {
        const delivered = await prismaClient_1.default.broadcastReceipt.count({
            where: { broadcastId: id },
        });
        const opened = await prismaClient_1.default.broadcastReceipt.count({
            where: { broadcastId: id, openedAt: { not: null } },
        });
        return { delivered, opened };
    },
    async createSession(data) {
        return prismaClient_1.default.groupSession.create({ data });
    },
    async getSessions() {
        return prismaClient_1.default.groupSession.findMany({
            orderBy: { startTime: 'desc' },
        });
    },
    async updateSession(id, data) {
        return prismaClient_1.default.groupSession.update({ where: { id }, data });
    },
    async deleteSession(id) {
        return prismaClient_1.default.groupSession.delete({ where: { id } });
    },
    async getSessionRsvps(id) {
        const rsvps = await prismaClient_1.default.groupSessionAttendance.findMany({
            where: { sessionId: id },
            include: { user: { select: { id: true, email: true } } },
        });
        const count = rsvps.length;
        const rows = rsvps.map(rsvp => ({
            userId: rsvp.user.id,
            email: rsvp.user.email,
            joinedAt: rsvp.joinedAt,
        }));
        const csvHeaders = 'userId,email,joinedAt';
        const csvRows = rows.map(row => `${row.userId},${row.email},${row.joinedAt?.toISOString() || ''}`).join('\n');
        const csvContent = `${csvHeaders}\n${csvRows}`;
        const uploadDir = path_1.default.join(process.cwd(), 'uploads', 'documents');
        fs_1.default.mkdirSync(uploadDir, { recursive: true });
        const filename = `session_${id}_rsvps_${Date.now()}.csv`;
        const filePath = path_1.default.join(uploadDir, filename);
        fs_1.default.writeFileSync(filePath, csvContent);
        const csvUrl = (0, storage_1.activeGetMediaUrl)(path_1.default.join('uploads', 'documents', filename));
        return { sessionId: id, count, rows, csvUrl };
    },
    async getOverviewAnalytics() {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const totalUsers = await prismaClient_1.default.user.count();
        const premiumUsers = await prismaClient_1.default.subscription.count({ where: { status: 'ACTIVE' } });
        const activeToday = await prismaClient_1.default.session.count({
            where: {
                createdAt: {
                    gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
                },
            },
        });
        const cards = await prismaClient_1.default.card.count();
        const meditations = await prismaClient_1.default.meditation.count();
        const guidance = await prismaClient_1.default.dailyGuidance.count();
        const pullsLast7Days = await prismaClient_1.default.oraclePull.groupBy({
            by: ['pulledAt'],
            where: {
                pulledAt: {
                    gte: sevenDaysAgo,
                },
            },
            _count: {
                pulledAt: true,
            },
        });
        const journalsLast7Days = await prismaClient_1.default.journalEntry.groupBy({
            by: ['createdAt'],
            where: {
                createdAt: {
                    gte: sevenDaysAgo,
                },
            },
            _count: {
                createdAt: true,
            },
        });
        return {
            totals: { users: totalUsers, premium: premiumUsers, activeToday },
            content: { cards, meditations, guidance },
            engagement7d: {
                pulls: pullsLast7Days.map(p => p._count.pulledAt),
                journals: journalsLast7Days.map(j => j._count.createdAt),
            },
        };
    },
};
exports.default = adminService;
//# sourceMappingURL=admin.service.js.map