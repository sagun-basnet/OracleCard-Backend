import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { toZonedTime } from 'date-fns-tz';
import { addHours } from 'date-fns';
import { CreateJournalEntryInput } from '../validations/journal.schema';

const journalService = {
  async getTodaysPrompt(userId: number) {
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

    const plan = user.subscriptions && user.subscriptions.length > 0 ? 'PREMIUM' : 'FREE';
    const timezone = user.profile?.timezone || 'UTC';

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

    let prompt = await Prisma.journalPrompt.findFirst({
      where: whereClause,
      orderBy: [
        { visibility: plan === 'PREMIUM' ? 'desc' : 'asc' },
        { scheduledAt: 'desc' }
      ],
    });

    if (!prompt) {
      const pastWhereClause: any = {
        isActive: true,
        scheduledAt: { lt: startOfDay },
        visibility: {
          in: plan === 'PREMIUM' ? ['FREE', 'PREMIUM'] : ['FREE'],
        }
      };

      const pastPrompts = await Prisma.journalPrompt.findMany({
        where: pastWhereClause,
      });

      if (pastPrompts.length > 0) {
        const randomIndex = Math.floor(Math.random() * pastPrompts.length);
        prompt = pastPrompts[randomIndex];
      }
    }

    if (!prompt) {
      throw new AppError(404, 'error', 'No active journal prompt found.');
    }

    return { prompt };
  },

  async createJournalEntry(userId: number, data: CreateJournalEntryInput) {
    const user = await Prisma.user.findUnique({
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
      throw new AppError(404, 'error', 'User not found');
    }

    const hasActiveSubscription = user.subscriptions && user.subscriptions.length > 0;
    const hasValidPromo = await Prisma.promoRedemption.findFirst({
      where: {
        userId: userId,
        promo: {
          isActive: true,
          expiresAt: { gt: new Date() },
        },
      },
    });

    const plan = hasActiveSubscription || hasValidPromo ? 'PREMIUM' : 'FREE';
    const timezone = user.profile?.timezone || 'UTC';

    let status: 'ACTIVE' | 'EPHEMERAL' = 'ACTIVE';
    let expiresAt: Date | null = null;

    if (plan === 'FREE') {
      status = 'EPHEMERAL';
      const nowInUserTz = toZonedTime(new Date(), timezone);
      expiresAt = addHours(nowInUserTz, 24);
    }

    const entry = await Prisma.journalEntry.create({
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

  async getJournalEntries(userId: number, limit: number, cursor?: number) {
    const items = await Prisma.journalEntry.findMany({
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

  async getJournalEntry(userId: number, entryId: number) {
    const entry = await Prisma.journalEntry.findFirst({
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
      throw new AppError(404, 'error', 'Journal entry not found');
    }

    if (entry.status === 'EPHEMERAL' && entry.expiresAt && entry.expiresAt < new Date()) {
      throw new AppError(410, 'error', 'This journal entry has expired and is no longer available because you are on a free plan.');
    }

    return entry;
  },

  async updateJournalEntry(userId: number, entryId: number, content: string) {
    const entry = await Prisma.journalEntry.findFirst({
      where: {
        id: entryId,
        userId: userId,
      },
    });

    if (!entry) {
      throw new AppError(404, 'error', 'Journal entry not found');
    }

    if (entry.status !== 'ACTIVE') {
      throw new AppError(403, 'error', 'Only active journal entries can be updated.');
    }

    const updatedEntry = await Prisma.journalEntry.update({
      where: { id: entryId },
      data: { content },
    });

    return updatedEntry;
  },

  async deleteJournalEntry(userId: number, entryId: number) {
    const entry = await Prisma.journalEntry.findFirst({
      where: {
        id: entryId,
        userId: userId,
      },
    });

    if (!entry) {
      throw new AppError(404, 'error', 'Journal entry not found');
    }

    if (entry.status !== 'ACTIVE') {
      throw new AppError(403, 'error', 'Only active journal entries can be deleted.');
    }

    await Prisma.journalEntry.update({
      where: { id: entryId },
      data: { status: 'DELETED' },
    });

    return { success: true };
  },
};

export default journalService;
