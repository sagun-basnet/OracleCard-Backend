import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { AdminSigninInput, GrantPromoInput, DeckCreateInput, DeckUpdateInput, CardInput, GuidanceCreateInput, GuidanceUpdateInput, MeditationCreateInput, MeditationUpdateInput, BroadcastCreateInput, BroadcastUpdateInput, SessionCreateInput, SessionUpdateInput } from '../validations/admin.schema';
import authService from './auth.service';
import { activeGetMediaUrl } from '../utils/storage';
import fs from 'fs';
import path from 'path';

const adminService = {
  async signin(data: AdminSigninInput) {
    const { email, password } = data;

    const user = await Prisma.user.findFirst({
      where: {
        email,
        role: 'ADMIN',
      },
    });

    if (!user) {
      throw new AppError(401, 'error', 'Invalid credentials or not an admin');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, 'error', 'Invalid credentials');
    }

    if (!process.env.JWT_SECRET) {
        throw new AppError(500, 'error', 'JWT secret not configured');
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '30d',
      }
    );

    return { token, role: user.role };
  },

  async getUsers(query: string, page: number, limit: number) {
    const where: any = {};
    if (query) {
      where.OR = [
        { name: { contains: query } },
        { email: { contains: query } },
      ];
    }

    const users = await Prisma.user.findMany({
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

    const total = await Prisma.user.count({ where });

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

  async grantPromo(userId: number, data: GrantPromoInput) {
    const { code } = data;

    const promoCode = await Prisma.promoCode.findFirst({
      where: { code, isActive: true },
    });

    if (!promoCode) {
      throw new AppError(404, 'error', 'Promo code not found or is not active');
    }

    await Prisma.promoRedemption.create({
      data: {
        promoId: promoCode.id,
        userId,
      },
    });

    return { applied: true };
  },

  async sendPasswordReset(userId: number) {
    const user = await Prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new AppError(404, 'error', 'User not found');
    }

    await authService.requestReset(user.email);

    return { success: true };
  },

  // Decks
  async createDeck(data: DeckCreateInput) {
    return Prisma.deck.create({ data });
  },

  async getDecks() {
    return Prisma.deck.findMany();
  },

  async updateDeck(id: number, data: DeckUpdateInput) {
    return Prisma.deck.update({ where: { id }, data });
  },

  // Cards
  async createCard(data: CardInput, file?: Express.Multer.File) {
    let imageMediaId: number | null = null;
    if (file) {
      const media = await Prisma.media.create({
        data: {
          type: 'IMAGE',
          title: data.title || 'Card Image',
          url: activeGetMediaUrl(file.path),
        },
      });
      imageMediaId = media.id;
    }

    return Prisma.card.create({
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

  // Media
  async uploadMedia(file: Express.Multer.File) {
    if (!file) {
      throw new AppError(400, 'error', 'No file uploaded.');
    }
    // In a real app, you would upload to a cloud storage and return the URL.
    // Use the activeGetMediaUrl to generate the URL
    const url = activeGetMediaUrl(file.path);
    return { url };
  },

  // Daily Guidance
  async createGuidance(data: GuidanceCreateInput, file?: Express.Multer.File) {
    let audioMediaId: number | null = null;
    if (file) {
      const media = await Prisma.media.create({
        data: {
          type: 'AUDIO',
          title: data.title,
          url: activeGetMediaUrl(file.path),
        },
      });
      audioMediaId = media.id;
    }

    return Prisma.dailyGuidance.create({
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
    return Prisma.dailyGuidance.findMany({
      include: { audioMedia: true },
      orderBy: { scheduledAt: 'desc' },
    });
  },

  async getGuidanceMetrics(id: number) {
    const delivered = await Prisma.dailyGuidanceReceipt.count({
      where: { guidanceId: id },
    });
    const opened = await Prisma.dailyGuidanceReceipt.count({
      where: { guidanceId: id, openedAt: { not: null } },
    });
    return { delivered, opened };
  },

  async updateGuidance(id: number, data: GuidanceUpdateInput, file?: Express.Multer.File) {
    let audioMediaId: number | null | undefined = undefined;

    if (file) {
      // If a new file is uploaded, create a new media entry
      const media = await Prisma.media.create({
        data: {
          type: 'AUDIO',
          title: data.title || 'Guidance Audio',
          url: activeGetMediaUrl(file.path),
        },
      });
      audioMediaId = media.id;
    } else if (data.audioUrl === null) {
      // If audioUrl is explicitly null, remove the audio
      audioMediaId = null;
    } else if (data.audioUrl) {
      // If audioUrl is provided (and no file), create a new media entry from the URL
      const media = await Prisma.media.create({
        data: {
          type: 'AUDIO',
          title: data.title || 'Guidance Audio',
          url: activeGetMediaUrl(data.audioUrl),
        },
      });
      audioMediaId = media.id;
    }

    return Prisma.dailyGuidance.update({
      where: { id },
      data: {
        title: data.title,
        message: data.message,
        audioMediaId,
        visibility: data.visibility,
        scheduledAt: data.scheduleAt === null ? null : (data.scheduleAt ? new Date(data.scheduleAt) : undefined),
      },
    });
  },

  async deleteGuidance(id: number) {
    return Prisma.dailyGuidance.update({
      where: { id },
      data: { isActive: false }, // Soft delete
    });
  },

  // Meditations
  async createMeditation(data: MeditationCreateInput, file?: Express.Multer.File) {
    let mediaId: number | null = null;
    if (file) {
        const media = await Prisma.media.create({
            data: {
                type: 'AUDIO',
                title: data.title,
                url: activeGetMediaUrl(file.path),
            },
        });
        mediaId = media.id;
    } else if (data.audioUrl) {
        const media = await Prisma.media.create({
            data: {
                type: 'AUDIO',
                title: data.title,
                url: activeGetMediaUrl(data.audioUrl),
            },
        });
        mediaId = media.id;
    }

    if (!mediaId) {
        throw new AppError(400, 'error', 'Audio file or URL is required for meditation');
    }

    return Prisma.meditation.create({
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
    return Prisma.meditation.findMany({
      include: { media: true },
    });
  },

  async updateMeditation(id: number, data: MeditationUpdateInput) {
    let mediaId: number | undefined = undefined;
    if (data.audioUrl) {
      const media = await Prisma.media.create({
        data: {
          type: 'AUDIO',
          title: data.title || 'Meditation Audio',
          url: activeGetMediaUrl(data.audioUrl),
        },
      });
      mediaId = media.id;
    }

    return Prisma.meditation.update({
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

  async deleteMeditation(id: number) {
    return Prisma.meditation.update({
      where: { id },
      data: { isActive: false }, // Soft delete
    });
  },

  // Broadcasts
  async createBroadcast(data: BroadcastCreateInput, file?: Express.Multer.File) {
    let mediaId: number | null = null;
    if (file) {
      const media = await Prisma.media.create({
        data: {
          type: data.type === 'AUDIO' ? 'AUDIO' : data.type === 'VIDEO' ? 'VIDEO' : 'DOCUMENT',
          title: data.title,
          url: activeGetMediaUrl(file.path),
        },
      });
      mediaId = media.id;
    } else if (data.mediaUrl) {
        const media = await Prisma.media.create({
            data: {
                type: data.type === 'AUDIO' ? 'AUDIO' : data.type === 'VIDEO' ? 'VIDEO' : 'DOCUMENT',
                title: data.title,
                url: activeGetMediaUrl(data.mediaUrl),
            },
        });
        mediaId = media.id;
    }

    return Prisma.broadcast.create({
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
    return Prisma.broadcast.findMany({
      include: { media: true },
      orderBy: { scheduledAt: 'desc' },
    });
  },

  async updateBroadcast(id: number, data: BroadcastUpdateInput) {
    let mediaId: number | undefined = undefined;
    if (data.mediaUrl) {
      const media = await Prisma.media.create({
        data: {
          type: data.type === 'AUDIO' ? 'AUDIO' : data.type === 'VIDEO' ? 'VIDEO' : 'DOCUMENT',
          title: data.title || 'Broadcast Media',
          url: activeGetMediaUrl(data.mediaUrl),
        },
      });
      mediaId = media.id;
    }

    return Prisma.broadcast.update({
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

  async deleteBroadcast(id: number) {
    const broadcast = await Prisma.broadcast.findUnique({ where: { id } });

    if (!broadcast) {
      throw new AppError(404, 'error', 'Broadcast not found');
    }

    if (broadcast.scheduledAt && broadcast.scheduledAt <= new Date()) {
      throw new AppError(400, 'error', 'Cannot delete a broadcast that has already been sent.');
    }

    return Prisma.broadcast.delete({ where: { id } });
  },

  async getBroadcastMetrics(id: number) {
    const delivered = await Prisma.broadcastReceipt.count({
      where: { broadcastId: id },
    });
    const opened = await Prisma.broadcastReceipt.count({
      where: { broadcastId: id, openedAt: { not: null } },
    });
    return { delivered, opened };
  },

  // Sessions
  async createSession(data: SessionCreateInput) {
    return Prisma.groupSession.create({ data });
  },

  async getSessions() {
    return Prisma.groupSession.findMany({
      orderBy: { startTime: 'desc' },
    });
  },

  async updateSession(id: number, data: SessionUpdateInput) {
    return Prisma.groupSession.update({ where: { id }, data });
  },

  async deleteSession(id: number) {
    return Prisma.groupSession.delete({ where: { id } });
  },

  async getSessionRsvps(id: number) {
    const rsvps = await Prisma.groupSessionAttendance.findMany({
      where: { sessionId: id },
      include: { user: { select: { id: true, email: true } } },
    });

    const count = rsvps.length;
    const rows = rsvps.map(rsvp => ({
      userId: rsvp.user.id,
      email: rsvp.user.email,
      joinedAt: rsvp.joinedAt,
    }));

    // Generate CSV content
    const csvHeaders = 'userId,email,joinedAt';
    const csvRows = rows.map(row => `${row.userId},${row.email},${row.joinedAt?.toISOString() || ''}`).join('\n');
    const csvContent = `${csvHeaders}\n${csvRows}`;

    // Define local path for CSV file
    const uploadDir = path.join(process.cwd(), 'uploads', 'documents');
    fs.mkdirSync(uploadDir, { recursive: true }); // Ensure directory exists
    const filename = `session_${id}_rsvps_${Date.now()}.csv`;
    const filePath = path.join(uploadDir, filename);

    // Write CSV to file
    fs.writeFileSync(filePath, csvContent);

    // Get absolute URL for the CSV file
    const csvUrl = activeGetMediaUrl(path.join('uploads', 'documents', filename));

    return { sessionId: id, count, rows, csvUrl };
  },

  // Analytics
  async getOverviewAnalytics() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const totalUsers = await Prisma.user.count();
    const premiumUsers = await Prisma.subscription.count({ where: { status: 'ACTIVE' } });
    const activeToday = await Prisma.session.count({
        where: {
            createdAt: {
                gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
        },
    });

    const cards = await Prisma.card.count();
    const meditations = await Prisma.meditation.count();
    const guidance = await Prisma.dailyGuidance.count();

    const pullsLast7Days = await Prisma.oraclePull.groupBy({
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

    const journalsLast7Days = await Prisma.journalEntry.groupBy({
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

export default adminService;
