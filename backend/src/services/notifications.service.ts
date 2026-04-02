import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { PreviewTargetsInput, SendNotificationInput } from '../validations/notifications.schema';
import fcmService from './fcm.service';

const notificationsService = {
  async getNotifications(userId: number, limit: number, cursor?: number) {
    const notifications = await Prisma.notification.findMany({
      where: { userId },
      take: limit,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: { sentAt: 'desc' },
    });

    const unreadCount = await Prisma.notification.count({
      where: { userId, openedAt: null },
    });

    const nextCursor = notifications.length === limit ? notifications[limit - 1].id : null;

    return { items: notifications, nextCursor, unreadCount };
  },

  async openNotification(userId: number, notificationId: number) {
    const notification = await Prisma.notification.findFirst({
        where: { id: notificationId, userId },
    });

    if (!notification) {
        throw new AppError(404, 'error', 'Notification not found');
    }

    if (notification.openedAt) {
        return { success: true }; // Already opened
    }

    await Prisma.notification.update({
      where: { id: notificationId },
      data: { openedAt: new Date() },
    });

    return { success: true };
  },

  async previewTargets(input: PreviewTargetsInput) {
    // This is a simplified implementation. A real implementation would be more complex.
    const where: any = {};
    if (input.segment === 'FREE') {
      where.subscriptions = { none: { status: 'ACTIVE' } };
    } else if (input.segment === 'PREMIUM') {
      where.subscriptions = { some: { status: 'ACTIVE' } };
    }

    if (input.filters?.hasDevice) {
        where.deviceTokens = { some: {} };
    }

    const estimatedUsers = await Prisma.user.count({ where });
    return { estimatedUsers };
  },

  async sendNotification(input: SendNotificationInput) {
    const where: any = {};
    if (input.segment === 'FREE') {
      where.subscriptions = { none: { status: 'ACTIVE' } };
    } else if (input.segment === 'PREMIUM') {
      where.subscriptions = { some: { status: 'ACTIVE' } };
    }

    const users = await Prisma.user.findMany({ where, include: { deviceTokens: true } });

    for (const user of users) {
      if (input.channels?.includes('INAPP')) {
        await Prisma.notification.create({
          data: {
            userId: user.id,
            type: 'INAPP',
            title: input.title,
            body: input.body,
          },
        });
      }

      if (input.channels?.includes('PUSH')) {
        for (const deviceToken of user.deviceTokens) {
          await fcmService.sendPushNotification(deviceToken.token, input.title, input.body);
        }
      }
    }

    const jobId = `notif_${new Date().toISOString()}`;
    console.log(`Notification job created: ${jobId}`, input);
    return { jobId, scheduled: !!input.scheduleAt };
  },

  async getJobStatus(jobId: string) {
    // Placeholder logic
    return {
      jobId,
      state: 'QUEUED',
      sent: 0,
      failed: 0,
    };
  },
};

export default notificationsService;
