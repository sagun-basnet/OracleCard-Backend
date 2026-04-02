import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { startOfDay, endOfDay } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const oracleService = {
  async getPullStatus(userId: number) {
    const user = await Prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: { select: { timezone: true } },
        subscriptions: {
          where: { 
            OR: [
              { status: 'ACTIVE' },
              { status: 'IN_TRIAL' },
              { status: 'PAST_DUE' }
            ]
          },
          select: { plan: { select: { name: true } } },
          orderBy: { startedAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!user) {
      throw new AppError(404, 'error', 'User not found');
    }

    const timezone = user.profile?.timezone || 'UTC';
    const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';

    const now = new Date();
    const zonedNow = toZonedTime(now, timezone);
    const startOfToday = startOfDay(zonedNow);
    const endOfToday = endOfDay(zonedNow);

    const startOfTodayUtc = fromZonedTime(startOfToday, timezone);
    const endOfTodayUtc = fromZonedTime(endOfToday, timezone);

    const pullsToday = await Prisma.oraclePull.count({
      where: {
        userId: userId,
        pulledAt: {
          gte: startOfTodayUtc,
          lte: endOfTodayUtc,
        },
      },
    });

    const lastPull = await Prisma.oraclePull.findFirst({
      where: { userId: userId },
      orderBy: { pulledAt: 'desc' },
    });

    let allowed = false;
    let remaining = 0;

    if (plan === 'PREMIUM') {
      allowed = true;
      remaining = -1; // Unlimited
    } else {
      if (pullsToday === 0) {
        allowed = true;
        remaining = 1;
      } else {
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

  async pullCard(userId: number) {
    const pullStatus = await this.getPullStatus(userId);

    if (!pullStatus.allowed) {
      const timezone = (await Prisma.user.findUnique({ where: { id: userId }, include: { profile: { select: { timezone: true } } } }))?.profile?.timezone || 'UTC';
      const now = new Date();
      const zonedNow = toZonedTime(now, timezone);
      const endOfToday = endOfDay(zonedNow);
      const nextResetLocal = new Date(endOfToday.getTime() + 1); // Start of next day

      throw new AppError(429, 'DAILY_LIMIT_REACHED', `You have reached your daily limit. Next reset is at ${nextResetLocal.toISOString()}`);
    }

    const activeDeck = await Prisma.deck.findFirst({
      where: { isActive: true },
      include: { cards: { where: { isActive: true } } },
    });

    if (!activeDeck || activeDeck.cards.length === 0) {
      throw new AppError(404, 'error', 'No active cards found.');
    }

    const randomIndex = Math.floor(Math.random() * activeDeck.cards.length);
    const randomCard = activeDeck.cards[randomIndex];

    const pulledCard = await Prisma.oraclePull.create({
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

export default oracleService;
