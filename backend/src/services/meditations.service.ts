import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { Meditation } from '@prisma/client';
import { Prisma as PrismaNamespace } from '@prisma/client';

const meditationsService = {
  async getMeditations(userId: number, limit: number, cursor?: number, q?: string, visibility?: string) {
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

    const where: any = {
      isActive: true,
    };

    if (q) {
      where.title = { contains: q };
    }

    if (visibility) {
      where.visibility = visibility;
    }

    const items = await Prisma.meditation.findMany({
      where,
      take: limit,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: { id: 'desc' } as PrismaNamespace.MeditationOrderByWithRelationInput,
      include: { media: { select: { durationSec: true, url: true } } },
    });

    const formattedItems = items.map((item: Meditation & { media: { durationSec: number | null, url: string | null } | null }) => {
      const locked = plan === 'FREE' && item.visibility === 'PREMIUM';
      return {
        id: item.id,
        title: item.title,
        durationSec: item.media?.durationSec || 0,
        visibility: item.visibility,
        locked,
        ...(locked ? {} : { streamUrl: item.media?.url || null }),
      };
    });

    const nextCursor = items.length === limit ? items[limit - 1].id : null;

    return {
      items: formattedItems,
      nextCursor,
    };
  },

  async getMeditation(userId: number, meditationId: number) {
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

    const meditation = await Prisma.meditation.findUnique({
      where: { id: meditationId },
      include: { media: true },
    });

    if (!meditation) {
      throw new AppError(404, 'error', 'Meditation not found');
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

  async getMeditationDownloadUrl(userId: number, meditationId: number) {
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

    if (plan !== 'PREMIUM') {
      throw new AppError(403, 'error', 'Only PREMIUM users can download meditations.');
    }

    const meditation = await Prisma.meditation.findUnique({
      where: { id: meditationId },
      include: { media: true },
    });

    if (!meditation) {
      throw new AppError(404, 'error', 'Meditation not found');
    }

    if (!meditation.isDownloadable) {
      throw new AppError(409, 'error', 'This meditation is not available for download.');
    }

    if (!meditation.media) {
      throw new AppError(404, 'error', 'No media found for this meditation.');
    }

    // In a real application, you would generate a signed URL here.
    // For now, we just return the direct URL.
    return { downloadUrl: meditation.media.url };
  },
};

export default meditationsService;