import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { toZonedTime } from 'date-fns-tz';

const broadcastsService = {
  async getBroadcasts(userId: number, limit: number, cursor?: number, from?: Date, to?: Date, type?: string) {
    const user = await Prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: { select: { timezone: true } },
        broadcastReceipts: { select: { broadcastId: true, openedAt: true } },
      },
    });

    if (!user) {
      throw new AppError(404, 'error', 'User not found');
    }

    const timezone = user.profile?.timezone || 'UTC';
    const now = new Date();
    const zonedNow = toZonedTime(now, timezone);

    const where: any = {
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

    const broadcasts = await Prisma.broadcast.findMany({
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

  async getBroadcast(broadcastId: number) {
    const broadcast = await Prisma.broadcast.findUnique({
      where: { id: broadcastId },
      include: { media: true },
    });

    if (!broadcast) {
      throw new AppError(404, 'error', 'Broadcast not found');
    }

    return broadcast;
  },

  async createReceipt(userId: number, broadcastId: number, openedAt?: Date) {
    const receipt = await Prisma.broadcastReceipt.upsert({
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
        sentAt: new Date(), // Assuming sentAt is now, as we don't have a separate push notification service
        openedAt: openedAt || new Date(),
      },
    });

    return { success: true };
  },
};

export default broadcastsService;
