import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const guidanceService = {
  async getTodaysGuidance(userId: number) {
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
    const startOfDay = new Date(zonedNow);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(zonedNow);
    endOfDay.setHours(23, 59, 59, 999);

    const whereClause: any = {
      isActive: true,
      scheduledAt: {
        gte: startOfDay,
        lte: endOfDay,
      },
      visibility: {
        in: plan === 'PREMIUM' ? ['FREE', 'PREMIUM'] : ['FREE'],
      }
    };

    let guidance = await Prisma.dailyGuidance.findFirst({
      where: whereClause,
      orderBy: [
        { visibility: plan === 'PREMIUM' ? 'desc' : 'asc' },
        { scheduledAt: 'desc' }
      ],
      include: { audioMedia: { select: { url: true } } },
    });

    if (!guidance) {
      const pastWhereClause: any = {
        isActive: true,
        scheduledAt: { lt: startOfDay },
      };

      if (plan === 'FREE') {
        pastWhereClause.visibility = 'FREE';
      }

      const pastGuidances = await Prisma.dailyGuidance.findMany({
        where: pastWhereClause,
        include: { audioMedia: { select: { url: true } } },
      });

      if (pastGuidances.length > 0) {
        const randomIndex = Math.floor(Math.random() * pastGuidances.length);
        guidance = pastGuidances[randomIndex];
      }
    }

    if (!guidance) {
      throw new AppError(404, 'error', 'No active guidance found.');
    }

    const hasAudio = !!guidance.audioMedia;
    const audioUrl = guidance.audioMedia ? guidance.audioMedia.url : undefined;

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

  async getGuidanceArchive(userId: number, limit: number, cursor?: number) {
    const user = await Prisma.user.findUnique({
      where: { id: userId },
      include: {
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

    const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';

    const whereClause: any = {
      isActive: true,
      scheduledAt: { lte: new Date() },
    };

    if (plan === 'FREE') {
      whereClause.visibility = 'FREE';
    }

    const items = await Prisma.dailyGuidance.findMany({
      where: whereClause,
      take: limit,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
      include: { audioMedia: { select: { url: true } } },
    });

    const formattedItems = items.map(item => {
      const hasAudio = !!item.audioMedia;
      const audioUrl = item.audioMedia ? item.audioMedia.url : undefined;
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

  async createReceipt(userId: number, guidanceId: number, openedAt?: Date) {
    const receipt = await Prisma.dailyGuidanceReceipt.upsert({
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

export default guidanceService;
