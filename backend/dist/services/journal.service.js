"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const date_fns_tz_1 = require("date-fns-tz");
const date_fns_1 = require("date-fns");
const journalService = {
    async getTodaysPrompt() {
        const prompt = await prismaClient_1.default.journalPrompt.findFirst({
            where: { isActive: true },
            orderBy: { id: 'desc' },
        });
        return { prompt };
    },
    async createJournalEntry(userId, data) {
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
        const timezone = user.profile?.timezone || 'UTC';
        let status = 'ACTIVE';
        let expiresAt = null;
        if (plan === 'FREE') {
            status = 'EPHEMERAL';
            const nowInUserTz = (0, date_fns_tz_1.toZonedTime)(new Date(), timezone);
            expiresAt = (0, date_fns_1.addHours)(nowInUserTz, 24);
        }
        const entry = await prismaClient_1.default.journalEntry.create({
            data: {
                userId,
                content: data.content,
                promptId: data.promptId,
                status,
                expiresAt,
            },
        });
        return {
            entryId: entry.id,
            status: entry.status,
            expiresAt: entry.expiresAt,
        };
    },
    async getJournalEntries(userId, limit, cursor) {
        const items = await prismaClient_1.default.journalEntry.findMany({
            where: {
                userId,
                status: { not: 'DELETED' },
                OR: [
                    { status: 'ACTIVE' },
                    {
                        status: 'EPHEMERAL',
                        expiresAt: { gt: new Date() },
                    },
                ],
            },
            take: limit,
            ...(cursor && { skip: 1, cursor: { id: cursor } }),
            orderBy: { createdAt: 'desc' },
        });
        const nextCursor = items.length === limit ? items[limit - 1].id : null;
        return {
            items,
            nextCursor,
        };
    },
    async getJournalEntry(userId, entryId) {
        const entry = await prismaClient_1.default.journalEntry.findFirst({
            where: {
                id: entryId,
                userId: userId,
                status: { not: 'DELETED' },
            },
            include: {
                prompt: true,
            },
        });
        if (!entry) {
            throw new AppError_1.AppError(404, 'error', 'Journal entry not found');
        }
        if (entry.status === 'EPHEMERAL' && entry.expiresAt && entry.expiresAt < new Date()) {
            throw new AppError_1.AppError(404, 'error', 'Journal entry has expired and is no longer available.');
        }
        return entry;
    },
    async updateJournalEntry(userId, entryId, content) {
        const entry = await prismaClient_1.default.journalEntry.findFirst({
            where: {
                id: entryId,
                userId: userId,
            },
        });
        if (!entry) {
            throw new AppError_1.AppError(404, 'error', 'Journal entry not found');
        }
        if (entry.status !== 'ACTIVE') {
            throw new AppError_1.AppError(403, 'error', 'Only active journal entries can be updated.');
        }
        const updatedEntry = await prismaClient_1.default.journalEntry.update({
            where: { id: entryId },
            data: { content },
        });
        return updatedEntry;
    },
    async deleteJournalEntry(userId, entryId) {
        const entry = await prismaClient_1.default.journalEntry.findFirst({
            where: {
                id: entryId,
                userId: userId,
            },
        });
        if (!entry) {
            throw new AppError_1.AppError(404, 'error', 'Journal entry not found');
        }
        if (entry.status !== 'ACTIVE') {
            throw new AppError_1.AppError(403, 'error', 'Only active journal entries can be deleted.');
        }
        await prismaClient_1.default.journalEntry.update({
            where: { id: entryId },
            data: { status: 'DELETED' },
        });
        return { success: true };
    },
};
exports.default = journalService;
//# sourceMappingURL=journal.service.js.map