import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { toZonedTime } from 'date-fns-tz';

const sessionsService = {
  async getUpcomingSessions(userId: number, from: Date, to: Date, limit: number) {
    const user = await Prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: { select: { timezone: true } },
        groupAttendances: { select: { sessionId: true } },
      },
    });

    if (!user) {
      throw new AppError(404, 'error', 'User not found');
    }

    const timezone = user.profile?.timezone || 'UTC';
    const now = new Date();
    const zonedNow = toZonedTime(now, timezone);

    const sessions = await Prisma.groupSession.findMany({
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

  async rsvp(userId: number, sessionId: number) {
    const user = await Prisma.user.findUnique({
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
      throw new AppError(404, 'error', 'User not found');
    }

    const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';

    const session = await Prisma.groupSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new AppError(404, 'error', 'Session not found');
    }

    if (session.isPremiumOnly && plan !== 'PREMIUM') {
      throw new AppError(403, 'error', 'This session is for PREMIUM users only.');
    }

    await Prisma.groupSessionAttendance.upsert({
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

  async cancelRsvp(userId: number, sessionId: number) {
    await Prisma.groupSessionAttendance.deleteMany({
      where: {
        sessionId: sessionId,
        userId: userId,
      },
    });

    return { success: true };
  },

  async getJoinLink(userId: number, sessionId: number) {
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

    const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';

    const session = await Prisma.groupSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new AppError(404, 'error', 'Session not found');
    }

    if (session.isPremiumOnly && plan !== 'PREMIUM') {
      throw new AppError(403, 'error', 'This session is for PREMIUM users only.');
    }

    const attendance = await Prisma.groupSessionAttendance.findFirst({
      where: {
        sessionId: sessionId,
        userId: userId,
      },
    });

    if (!attendance) {
      throw new AppError(403, 'error', 'You have not RSVPd for this session.');
    }

    const timezone = user.profile?.timezone || 'UTC';
    const now = new Date();
    const zonedNow = toZonedTime(now, timezone);
    const startTimeMinus5 = new Date(session.startTime.getTime() - 5 * 60 * 1000);

    if (zonedNow < startTimeMinus5 || zonedNow > session.endTime) {
      throw new AppError(403, 'error', 'You can only join this session within 5 minutes of the start time and before the end time.');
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

  async getPastSessions(userId: number, limit: number, cursor?: number) {
    const user = await Prisma.user.findUnique({
      where: { id: userId },
      include: {
        groupAttendances: { select: { sessionId: true, joinedAt: true } },
      },
    });

    if (!user) {
      throw new AppError(404, 'error', 'User not found');
    }

    const now = new Date();

    const sessions = await Prisma.groupSession.findMany({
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

export default sessionsService;
