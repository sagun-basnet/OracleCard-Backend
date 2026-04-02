"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const date_fns_1 = require("date-fns");
const date_fns_tz_1 = require("date-fns-tz");
const oracleService = {
    async getPullStatus(userId) {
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
        const startOfToday = (0, date_fns_1.startOfDay)(zonedNow);
        const endOfToday = (0, date_fns_1.endOfDay)(zonedNow);
        const startOfTodayUtc = (0, date_fns_tz_1.fromZonedTime)(startOfToday, timezone);
        const endOfTodayUtc = (0, date_fns_tz_1.fromZonedTime)(endOfToday, timezone);
        const pullsToday = await prismaClient_1.default.oraclePull.count({
            where: {
                userId: userId,
                pulledAt: {
                    gte: startOfTodayUtc,
                    lte: endOfTodayUtc,
                },
            },
        });
        const lastPull = await prismaClient_1.default.oraclePull.findFirst({
            where: { userId: userId },
            orderBy: { pulledAt: 'desc' },
        });
        let allowed = false;
        let remaining = 0;
        if (plan === 'PREMIUM') {
            allowed = true;
            remaining = -1;
        }
        else {
            if (pullsToday === 0) {
                allowed = true;
                remaining = 1;
            }
            else {
                allowed = false;
                remaining = 0;
            }
        }
        return {
            allowed,
            remaining,
            lastPulledAt: lastPull?.pulledAt || null,
        };
    },
    async pullCard(userId) {
        const pullStatus = await this.getPullStatus(userId);
        if (!pullStatus.allowed) {
            const timezone = (await prismaClient_1.default.user.findUnique({ where: { id: userId }, include: { profile: { select: { timezone: true } } } }))?.profile?.timezone || 'UTC';
            const now = new Date();
            const zonedNow = (0, date_fns_tz_1.toZonedTime)(now, timezone);
            const endOfToday = (0, date_fns_1.endOfDay)(zonedNow);
            const nextResetLocal = new Date(endOfToday.getTime() + 1);
            throw new AppError_1.AppError(429, 'DAILY_LIMIT_REACHED', `You have reached your daily limit. Next reset is at ${nextResetLocal.toISOString()}`);
        }
        const activeDeck = await prismaClient_1.default.deck.findFirst({
            where: { isActive: true },
            include: { cards: { where: { isActive: true } } },
        });
        if (!activeDeck || activeDeck.cards.length === 0) {
            throw new AppError_1.AppError(404, 'error', 'No active cards found.');
        }
        const randomIndex = Math.floor(Math.random() * activeDeck.cards.length);
        const randomCard = activeDeck.cards[randomIndex];
        const pulledCard = await prismaClient_1.default.oraclePull.create({
            data: {
                userId: userId,
                cardId: randomCard.id,
            },
            include: {
                card: {
                    include: {
                        imageMedia: { select: { url: true } },
                    },
                },
            },
        });
        return {
            card: {
                id: pulledCard.card.id,
                title: pulledCard.card.title,
                message: pulledCard.card.message,
                imageUrl: pulledCard.card.imageMedia?.url || null,
            },
            pulledAt: pulledCard.pulledAt,
        };
    },
};
exports.default = oracleService;
//# sourceMappingURL=oracle.service.js.map