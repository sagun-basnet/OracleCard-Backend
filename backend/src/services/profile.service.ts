import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { CreateProfileInput, UpdateProfileInput } from '../validations/profile.schema';

const profileService = {
  async createOrUpdateProfile(userId: number, profileData: CreateProfileInput) {
    const { timezone, bio } = profileData;

    const profile = await Prisma.profile.upsert({
      where: { userId: userId },
      update: {
        timezone,
        bio,
      },
      create: {
        userId,
        timezone,
        bio,
      },
    });

    return profile;
  },

  async updateProfile(userId: number, updateData: UpdateProfileInput) {
    const { name, timezone, bio, pushEnabled } = updateData;

    // Update User name if provided
    if (name !== undefined) {
      await Prisma.user.update({
        where: { id: userId },
        data: { name },
      });
    }

    // Update Profile fields
    const profile = await Prisma.profile.update({
      where: { userId: userId },
      data: {
        timezone,
        bio,
        pushEnabled,
      },
    });

    return profile;
  },

  async getProfile(userId: number) {
    const profile = await Prisma.profile.findUnique({
      where: { userId: userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            updatedAt: true,
            subscriptions: {
              where: { 
                OR: [
                  { status: 'ACTIVE' },
                  { status: 'IN_TRIAL' },
                  { status: 'PAST_DUE' }
                ]
              },
              orderBy: { startedAt: 'desc' },
              take: 1,
              include: {
                plan: true,
              },
            },
            _count: {
              select: {
                journalEntries: true,
                oraclePulls: true,
                userMeditationActivities: true,
              },
            },
          },
        },
      },
    });

    if (!profile || !profile.user) {
      throw new AppError(404, 'error', 'Profile not found');
    }

    const { user, ...restOfProfile } = profile;
    const plan = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0].plan.name : 'FREE';

    const response = {
        ...restOfProfile,
        user: {
            ...user,
            plan: plan,
            timezone: profile.timezone
        }
    };

    return response;
  },
};

export default profileService;
