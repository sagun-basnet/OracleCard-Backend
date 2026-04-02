import { PrismaClient, JournalEntryStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

const prisma = new PrismaClient();

// Helper function to get media URL
const getLocalMediaUrl = (filePath: string): string => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/${filePath}`;
};

async function main() {
  // Clear existing data
  await prisma.broadcastReceipt.deleteMany({});
  await prisma.broadcast.deleteMany({});
  await prisma.userMeditationActivity.deleteMany({});
  await prisma.meditation.deleteMany({});
  await prisma.dailyGuidanceReceipt.deleteMany({});
  await prisma.dailyGuidance.deleteMany({});
  await prisma.journalEntry.deleteMany({});
  await prisma.journalPrompt.deleteMany({});
  await prisma.oraclePull.deleteMany({});
  await prisma.card.deleteMany({});
  await prisma.deck.deleteMany({});
  await prisma.promoRedemption.deleteMany({});
  await prisma.promoCode.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.subscriptionPlan.deleteMany({});
  await prisma.groupSessionAttendance.deleteMany({});
  await prisma.groupSession.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.deviceToken.deleteMany({});
  await prisma.authProvider.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.media.deleteMany({});
  await prisma.user.deleteMany({});

  const passwordHash = bcrypt.hashSync('password123', 10);
  console.log('Generated password hash for admin/user:', passwordHash);

  // --- Users ---
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { passwordHash: passwordHash },
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: passwordHash,
      role: 'ADMIN',
    },
  });

  const freeUser = await prisma.user.upsert({
    where: { email: 'freeuser@example.com' },
    update: { passwordHash: passwordHash },
    create: {
      email: 'freeuser@example.com',
      name: 'Free User',
      passwordHash: passwordHash,
      role: 'USER',
    },
  });

  const premiumUser = await prisma.user.upsert({
    where: { email: 'premiumuser@example.com' },
    update: { passwordHash: passwordHash },
    create: {
      email: 'premiumuser@example.com',
      name: 'Premium User',
      passwordHash: passwordHash,
      role: 'USER',
    },
  });

  const userWithHistory = await prisma.user.upsert({
    where: { email: 'historyuser@example.com' },
    update: { passwordHash: passwordHash },
    create: {
      email: 'historyuser@example.com',
      name: 'User With History',
      passwordHash: passwordHash,
      role: 'USER',
    },
  });

  const inactiveUser = await prisma.user.upsert({
    where: { email: 'inactiveuser@example.com' },
    update: { passwordHash: passwordHash },
    create: {
      email: 'inactiveuser@example.com',
      name: 'Inactive User',
      passwordHash: passwordHash,
      role: 'USER',
    },
  });

  const passwordResetUser = await prisma.user.upsert({
    where: { email: 'resetuser@example.com' },
    update: { passwordHash: passwordHash },
    create: {
      email: 'resetuser@example.com',
      name: 'Password Reset User',
      passwordHash: passwordHash,
      passwordResetOtp: '123456',
      passwordResetExpires: new Date(Date.now() + 3600 * 1000), // Expires in 1 hour
      role: 'USER',
    },
  });

  console.log({ adminUser, freeUser, premiumUser, userWithHistory, inactiveUser, passwordResetUser });

  // --- Profiles ---
  await prisma.profile.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: { userId: adminUser.id, timezone: 'Asia/Kathmandu', pushEnabled: true },
  });

  await prisma.profile.upsert({
    where: { userId: freeUser.id },
    update: {},
    create: { userId: freeUser.id, timezone: 'America/New_York', pushEnabled: false },
  });

  await prisma.profile.upsert({
    where: { userId: premiumUser.id },
    update: {},
    create: { userId: premiumUser.id, timezone: 'Europe/London', pushEnabled: true },
  });

  await prisma.profile.upsert({
    where: { userId: userWithHistory.id },
    update: {},
    create: { userId: userWithHistory.id, timezone: 'Asia/Kolkata', pushEnabled: true },
  });

  await prisma.profile.upsert({
    where: { userId: inactiveUser.id },
    update: {},
    create: { userId: inactiveUser.id, timezone: 'Pacific/Honolulu', pushEnabled: false },
  });

  await prisma.profile.upsert({
    where: { userId: passwordResetUser.id },
    update: {},
    create: { userId: passwordResetUser.id, timezone: 'Europe/Paris', pushEnabled: true },
  });

  // --- Auth Providers ---
  await prisma.authProvider.create({
    data: {
      userId: freeUser.id,
      provider: 'GOOGLE',
      providerUserId: 'google12345',
    },
  });

  await prisma.authProvider.create({
    data: {
      userId: premiumUser.id,
      provider: 'APPLE',
      providerUserId: 'apple67890',
    },
  });

  // --- Device Tokens ---
  await prisma.deviceToken.create({
    data: {
      userId: premiumUser.id,
      platform: 'IOS',
      token: 'ios_device_token_123',
      lastUsedAt: new Date(),
    },
  });

  await prisma.deviceToken.create({
    data: {
      userId: freeUser.id,
      platform: 'ANDROID',
      token: 'android_device_token_456',
      lastUsedAt: new Date(new Date().setDate(new Date().getDate() - 10)),
    },
  });

  await prisma.deviceToken.create({
    data: {
      userId: userWithHistory.id,
      platform: 'WEB',
      token: 'web_device_token_789',
      lastUsedAt: new Date(new Date().setDate(new Date().getDate() - 5)),
    },
  });

  // --- Sessions ---
  await prisma.session.create({
    data: {
      userId: adminUser.id,
      token: 'admin_session_token',
      expiresAt: new Date(new Date().setDate(new Date().getDate() + 1)),
    },
  });

  await prisma.session.create({
    data: {
      userId: userWithHistory.id,
      token: 'history_user_session_token',
      expiresAt: new Date(new Date().setDate(new Date().getDate() + 1)),
      createdAt: new Date(new Date().setDate(new Date().getDate() - 30)),
    },
  });

  // --- Subscription Plans ---
  const monthlyPlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Monthly',
      interval: 'MONTH',
      priceCents: 999,
      currency: 'USD',
      isActive: true,
      freeTrialDays: 7,
      externalPriceId: 'price_monthly_123',
    },
  });

  const yearlyPlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Yearly',
      interval: 'YEAR',
      priceCents: 7999,
      currency: 'USD',
      isActive: true,
      freeTrialDays: 14,
      externalPriceId: 'price_yearly_456',
    },
  });

  const inactivePlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Legacy Plan',
      interval: 'MONTH',
      priceCents: 599,
      currency: 'USD',
      isActive: false,
    },
  });

  console.log({ monthlyPlan, yearlyPlan, inactivePlan });

  // --- Subscriptions ---
  // Admin User Subscription
  let adminSubscription = await prisma.subscription.findFirst({ where: { userId: adminUser.id } });
  if (!adminSubscription) {
    adminSubscription = await prisma.subscription.create({
      data: {
        userId: adminUser.id,
        planId: yearlyPlan.id,
        status: 'ACTIVE',
        startedAt: new Date(),
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        externalSubscriptionId: 'sub_admin_yearly',
      },
    });
  } else {
    adminSubscription = await prisma.subscription.update({
      where: { id: adminSubscription.id },
      data: { planId: yearlyPlan.id, status: 'ACTIVE', currentPeriodEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)) },
    });
  }

  // Premium User Subscription
  let premiumUserSubscription = await prisma.subscription.findFirst({ where: { userId: premiumUser.id } });
  if (!premiumUserSubscription) {
    premiumUserSubscription = await prisma.subscription.create({
      data: {
        userId: premiumUser.id,
        planId: monthlyPlan.id,
        status: 'ACTIVE',
        startedAt: new Date(),
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        externalSubscriptionId: 'sub_premium_monthly',
      },
    });
  } else {
    premiumUserSubscription = await prisma.subscription.update({
      where: { id: premiumUserSubscription.id },
      data: { planId: monthlyPlan.id, status: 'ACTIVE', currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1)) },
    });
  }

  await prisma.subscription.create({
    data: {
      userId: userWithHistory.id,
      planId: monthlyPlan.id,
      status: 'CANCELED',
      startedAt: new Date(new Date().setMonth(new Date().getMonth() - 3)),
      currentPeriodStart: new Date(new Date().setMonth(new Date().getMonth() - 3)),
      currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() - 2)),
      cancelAtPeriodEnd: true,
      externalSubscriptionId: 'sub_history_canceled',
    },
  });

  await prisma.subscription.create({
    data: {
      userId: inactiveUser.id,
      planId: yearlyPlan.id,
      status: 'EXPIRED',
      startedAt: new Date(new Date().setFullYear(new Date().getFullYear() - 2)),
      currentPeriodStart: new Date(new Date().setFullYear(new Date().getFullYear() - 2)),
      currentPeriodEnd: new Date(new Date().setFullYear(new Date().getFullYear() - 1)),
      externalSubscriptionId: 'sub_inactive_expired',
    },
  });

  // Removed IN_TRIAL subscription for freeUser to make it a true free user

  await prisma.subscription.create({
    data: {
      userId: passwordResetUser.id,
      planId: monthlyPlan.id,
      status: 'PAST_DUE',
      startedAt: new Date(new Date().setMonth(new Date().getMonth() - 1)),
      currentPeriodStart: new Date(new Date().setMonth(new Date().getMonth() - 1)),
      currentPeriodEnd: new Date(new Date().setDate(new Date().getDate() - 5)), // 5 days past due
      externalSubscriptionId: 'sub_reset_pastdue',
    },
  });

  console.log({ adminSubscription, premiumUserSubscription });

  // --- Promo Codes ---
  const promoCode = await prisma.promoCode.create({
    data: {
      code: 'WELCOME10',
      discountPercent: 10,
      isActive: true,
      expiresAt: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
    },
  });

  const expiredPromo = await prisma.promoCode.create({
    data: {
      code: 'OLDPROMO',
      discountCents: 500,
      isActive: false,
      expiresAt: new Date(new Date().setDate(new Date().getDate() - 10)),
    },
  });

  await prisma.promoRedemption.create({
    data: {
      promoId: promoCode.id,
      userId: userWithHistory.id,
      redeemedAt: new Date(new Date().setDate(new Date().getDate() - 5)),
    },
  });

  console.log({ promoCode, expiredPromo });

  // --- Payments ---
  await prisma.payment.createMany({
    data: [
      { userId: premiumUser.id, planId: monthlyPlan.id, provider: 'STRIPE', status: 'SUCCEEDED', amountCents: 999, currency: 'USD', createdAt: new Date(new Date().setMonth(new Date().getMonth() - 1)) },
      { userId: premiumUser.id, planId: monthlyPlan.id, provider: 'STRIPE', status: 'SUCCEEDED', amountCents: 999, currency: 'USD', createdAt: new Date(new Date().setMonth(new Date().getMonth() - 2)) },
      { userId: userWithHistory.id, planId: yearlyPlan.id, provider: 'PAYPAL', status: 'FAILED', amountCents: 7999, currency: 'USD', createdAt: new Date(new Date().setMonth(new Date().getMonth() - 4)) },
      { userId: adminUser.id, planId: yearlyPlan.id, provider: 'RAZORPAY', status: 'SUCCEEDED', amountCents: 7999, currency: 'USD', createdAt: new Date(new Date().setFullYear(new Date().getFullYear() - 1)), razorpayOrderId: 'rzp_order_admin', razorpayPaymentId: 'rzp_payment_admin', razorpaySignature: 'rzp_signature_admin' },
      { userId: freeUser.id, planId: monthlyPlan.id, provider: 'STRIPE', status: 'PENDING', amountCents: 999, currency: 'USD', createdAt: new Date() },
      { userId: premiumUser.id, planId: monthlyPlan.id, provider: 'STRIPE', status: 'REFUNDED', amountCents: 999, currency: 'USD', createdAt: new Date(new Date().setMonth(new Date().getMonth() - 3)) },
    ],
  });

  // --- Media ---
  const audioFilePath1 = 'uploads/audio/OneRepublic - Counting Stars (Lyrics).mp3';
  const audioFilePath2 = 'uploads/audio/shawn.mp3';
  const imageFilePath1 = 'uploads/images/761f454e-c711-4bae-a8fc-b12761df6708.jpeg';
  const imageFilePath2 = 'uploads/images/jerseyhub (1).png';
  const videoFilePath = 'uploads/documents/sample_video.mp4'; // Placeholder for video
  const documentFilePath = 'uploads/documents/sample_doc.pdf'; // Placeholder for document

  let audioMedia1, audioMedia2, imageMedia1, imageMedia2, videoMedia, documentMedia;

  if (!fs.existsSync(path.join(process.cwd(), audioFilePath1))) {
    throw new Error(`Audio file not found: ${audioFilePath1}. Seeding cannot continue without it.`);
  }
  audioMedia1 = await prisma.media.create({
    data: {
      type: 'AUDIO',
      title: 'Counting Stars Audio',
      description: 'An uplifting audio track.',
      url: getLocalMediaUrl(audioFilePath1),
      durationSec: 257,
      uploadedById: adminUser.id,
    },
  });

  if (!fs.existsSync(path.join(process.cwd(), audioFilePath2))) {
    throw new Error(`Audio file not found: ${audioFilePath2}. Seeding cannot continue without it.`);
  }
  audioMedia2 = await prisma.media.create({
    data: {
      type: 'AUDIO',
      title: 'Shawn Audio',
      description: 'A calming audio piece.',
      url: getLocalMediaUrl(audioFilePath2),
      durationSec: 180,
      uploadedById: adminUser.id,
    },
  });

  if (fs.existsSync(path.join(process.cwd(), imageFilePath1))) {
    imageMedia1 = await prisma.media.create({
      data: {
        type: 'IMAGE',
        title: 'Abstract Image 1',
        description: 'A vibrant abstract image.',
        url: getLocalMediaUrl(imageFilePath1),
        uploadedById: adminUser.id,
      },
    });
  } else {
    console.warn(`Image file not found: ${imageFilePath1}. Skipping media creation.`);
  }

  if (fs.existsSync(path.join(process.cwd(), imageFilePath2))) {
    imageMedia2 = await prisma.media.create({
      data: {
        type: 'IMAGE',
        title: 'Jersey Hub Image',
        description: 'A sample image for the jersey hub.',
        url: getLocalMediaUrl(imageFilePath2),
        uploadedById: adminUser.id,
      },
    });
  } else {
    console.warn(`Image file not found: ${imageFilePath2}. Skipping media creation.`);
  }

  // Placeholder for video and document media (assuming they exist in uploads/documents)
  // User needs to manually place these files for the URLs to be valid
  if (fs.existsSync(path.join(process.cwd(), videoFilePath))) {
    videoMedia = await prisma.media.create({
      data: {
        type: 'VIDEO',
        title: 'Sample Video',
        description: 'A short introductory video.',
        url: getLocalMediaUrl(videoFilePath),
        durationSec: 60,
        uploadedById: adminUser.id,
      },
    });
  } else {
    console.warn(`Video file not found: ${videoFilePath}. Skipping media creation.`);
  }

  if (fs.existsSync(path.join(process.cwd(), documentFilePath))) {
    documentMedia = await prisma.media.create({
      data: {
        type: 'DOCUMENT',
        title: 'Sample Document',
        description: 'A PDF document with important information.',
        url: getLocalMediaUrl(documentFilePath),
        uploadedById: adminUser.id,
      },
    });
  } else {
    console.warn(`Document file not found: ${documentFilePath}. Skipping media creation.`);
  }

  console.log({ audioMedia1, audioMedia2, imageMedia1, imageMedia2, videoMedia, documentMedia });

  // --- Decks & Cards ---
  const defaultDeck = await prisma.deck.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Default Deck',
      description: 'The default deck of oracle cards.',
      isActive: true,
    },
  });

  const inactiveDeck = await prisma.deck.create({
    data: {
      name: 'Inactive Deck',
      description: 'A deck that is no longer active.',
      isActive: false,
    },
  });

  const card1 = await prisma.card.create({
    data: {
      deckId: defaultDeck.id,
      title: 'The Sun',
      message: 'Positive energy awaits.',
      imageMediaId: imageMedia1?.id,
      visibility: 'FREE',
      isActive: true,
    },
  });

  const card2 = await prisma.card.create({
    data: {
      deckId: defaultDeck.id,
      title: 'The Moon',
      message: 'Trust your intuition.',
      imageMediaId: imageMedia2?.id,
      visibility: 'PREMIUM',
      isActive: true,
    },
  });

  const card3 = await prisma.card.create({
    data: {
      deckId: defaultDeck.id,
      title: 'The Star',
      message: 'Hope and inspiration are near.',
      visibility: 'FREE',
      isActive: true,
    },
  });

  const card4 = await prisma.card.create({
    data: {
      deckId: defaultDeck.id,
      title: 'The World',
      message: 'Completion and fulfillment.',
      imageMediaId: imageMedia1?.id,
      visibility: 'PREMIUM',
      isActive: true,
    },
  });

  const card5 = await prisma.card.create({
    data: {
      deckId: defaultDeck.id,
      title: 'The Fool',
      message: 'Begin a new journey.',
      imageMediaId: imageMedia2?.id,
      visibility: 'FREE',
      isActive: true,
    },
  });

  const inactiveCard = await prisma.card.create({
    data: {
      deckId: inactiveDeck.id,
      title: 'Hidden Card',
      message: 'This card is not active.',
      visibility: 'FREE',
      isActive: false,
    },
  });

  const allCards = [card1, card2, card3, card4, card5, inactiveCard];

  console.log({ defaultDeck, inactiveDeck, card1, card2, card3, card4, card5, inactiveCard });

  // --- Oracle Pulls ---
  const createOraclePulls = async (userId: number, numPulls: number) => {
    for (let i = 0; i < numPulls; i++) {
      const randomCard = allCards[Math.floor(Math.random() * allCards.length)];
      const randomDaysAgo = Math.floor(Math.random() * 365 * 2) + 1; // Up to 2 years of history
      await prisma.oraclePull.create({
        data: {
          userId: userId,
          cardId: randomCard.id,
          pulledAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
        },
      });
    }
  };

  await createOraclePulls(freeUser.id, 30);
  await createOraclePulls(premiumUser.id, 70);
  await createOraclePulls(userWithHistory.id, 150);

  // --- Daily Guidance ---
  const createDailyGuidance = async (numGuidance: number) => {
    for (let i = 0; i < numGuidance; i++) {
      const randomDaysAgo = Math.floor(Math.random() * 365 * 2) + 1; // Up to 2 years of history
      const isPremium = Math.random() > 0.5;
      const audioId = i % 2 === 0 ? audioMedia1.id : audioMedia2.id;
      const isActive = Math.random() > 0.1; // 90% active

      await prisma.dailyGuidance.create({
        data: {
          title: `Guidance Title ${i + 1}`,
          message: `This is a message for guidance ${i + 1}. It is about ${isPremium ? 'premium' : 'free'} content. It also has an audio.`,
          audioMediaId: audioId,
          visibility: isPremium ? 'PREMIUM' : 'FREE',
          scheduledAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
          isActive: isActive,
          createdById: adminUser.id,
        },
      });
    }
  };

  await createDailyGuidance(100);

  const allGuidance = await prisma.dailyGuidance.findMany();

  // --- Daily Guidance Receipts ---
  const createGuidanceReceipts = async (userId: number, numReceipts: number) => {
    const userGuidancePairs = new Set<string>();
    const receiptsToCreate: { guidanceId: number; userId: number; deliveredAt: Date; openedAt?: Date; }[] = [];

    for (let i = 0; i < numReceipts; i++) {
      const randomGuidance = allGuidance[Math.floor(Math.random() * allGuidance.length)];
      const pairKey = `${randomGuidance.id}-${userId}`;

      if (!userGuidancePairs.has(pairKey)) {
        userGuidancePairs.add(pairKey);
        const randomDaysAgo = Math.floor(Math.random() * 365 * 2) + 1; // Up to 2 years of history
        receiptsToCreate.push({
          guidanceId: randomGuidance.id,
          userId: userId,
          deliveredAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
          openedAt: Math.random() > 0.2 ? new Date(new Date().setDate(new Date().getDate() - randomDaysAgo + 1)) : undefined, // 80% chance of being opened
        });
      }
    }
    await prisma.dailyGuidanceReceipt.createMany({ data: receiptsToCreate, skipDuplicates: true });
  };

  await createGuidanceReceipts(freeUser.id, 50);
  await createGuidanceReceipts(premiumUser.id, 100);
  await createGuidanceReceipts(userWithHistory.id, 200);

  // --- Journal Prompts & Entries ---
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const twoDaysAgo = new Date();
  twoDaysAgo.setDate(today.getDate() - 2);

  const journalPrompt1 = await prisma.journalPrompt.create({
    data: {
      text: 'What energy did today’s card awaken in you?',
      visibility: 'FREE',
      isActive: true,
      scheduledAt: today,
    },
  });

  const journalPrompt2 = await prisma.journalPrompt.create({
    data: {
      text: 'Reflect on a challenge you overcame recently.',
      visibility: 'PREMIUM',
      isActive: true,
      scheduledAt: yesterday,
    },
  });

  const journalPrompt3 = await prisma.journalPrompt.create({
    data: {
      text: 'Describe a moment of peace you experienced today.',
      visibility: 'FREE',
      isActive: true,
      scheduledAt: twoDaysAgo,
    },
  });

  const inactiveJournalPrompt = await prisma.journalPrompt.create({
    data: {
      text: 'An old prompt, no longer in use.',
      visibility: 'FREE',
      isActive: false,
      scheduledAt: twoDaysAgo,
    },
  });

  const journalPrompt4 = await prisma.journalPrompt.create({
    data: {
      text: 'This is a premium prompt for today.',
      visibility: 'PREMIUM',
      isActive: true,
      scheduledAt: today,
    },
  });

  const allJournalPrompts = [journalPrompt1, journalPrompt2, journalPrompt3, inactiveJournalPrompt, journalPrompt4];

  const createJournalEntries = async (userId: number, numEntries: number, isPremiumUser: boolean = false) => {
    for (let i = 0; i < numEntries; i++) {
      const randomPrompt = allJournalPrompts[Math.floor(Math.random() * allJournalPrompts.length)];
      
      // Vary createdAt dates: some in the past, some recent, some slightly in the future
      let createdAt: Date;
      const randomOffsetDays = Math.floor(Math.random() * 365 * 2) - 30; // From ~2 years ago to ~30 days in future
      createdAt = new Date(new Date().setDate(new Date().getDate() + randomOffsetDays));

      let status: JournalEntryStatus = 'ACTIVE';
      let expiresAt: Date | null = null;

      if (!isPremiumUser) {
        // Simulate free user behavior for EPHEMERAL entries
        if (Math.random() < 0.4) { // 40% chance to be EPHEMERAL for free users
          status = 'EPHEMERAL';
          // For the first 2 EPHEMERAL entries, make them expired for testing
          if (i < 2) {
            expiresAt = new Date(createdAt.getTime() - (Math.random() * 24 * 60 * 60 * 1000) - (1000 * 60 * 60 * 24 * 7)); // Expired a week ago
          } else {
            expiresAt = new Date(createdAt.getTime() + (24 * 60 * 60 * 1000)); // Expires 24 hours after creation
          }
        }
      }
      
      if (Math.random() < 0.1) { // 10% chance to be DELETED (can apply to both free and premium for testing)
        status = 'DELETED';
        expiresAt = null; // Deleted entries don't expire
      }

      await prisma.journalEntry.create({
        data: {
          userId: userId,
          promptId: randomPrompt.id,
          content: `This is a journal entry for prompt '${randomPrompt.text}' created on ${createdAt.toISOString().split('T')[0]}. Status: ${status}.`,
          createdAt: createdAt,
          status: status,
          expiresAt: expiresAt,
        },
      });
    }
  };

  await createJournalEntries(freeUser.id, 25, false);
  await createJournalEntries(premiumUser.id, 60, true);
  await createJournalEntries(userWithHistory.id, 120, true);

  console.log({ journalPrompt1, journalPrompt2, journalPrompt3, inactiveJournalPrompt, journalPrompt4 });

  // --- Meditations ---
  const meditation1 = await prisma.meditation.create({
    data: {
      title: 'Morning Calm',
      description: 'Gently ease into your day.',
      mediaId: audioMedia1.id,
      visibility: 'PREMIUM',
      isDownloadable: true,
      isActive: true,
    },
  });

  const meditation2 = await prisma.meditation.create({
    data: {
      title: 'Focus Breath',
      description: 'A short meditation to focus your mind.',
      mediaId: audioMedia2.id,
      visibility: 'FREE',
      isDownloadable: false,
      isActive: true,
    },
  });

  const meditation3 = await prisma.meditation.create({
    data: {
      title: 'Deep Sleep',
      description: 'Relax and drift into peaceful sleep.',
      mediaId: audioMedia1.id,
      visibility: 'PREMIUM',
      isDownloadable: true,
      isActive: true,
    },
  });

  const inactiveMeditation = await prisma.meditation.create({
    data: {
      title: 'Old Meditation',
      description: 'This meditation is no longer active.',
      mediaId: audioMedia2.id,
      visibility: 'FREE',
      isDownloadable: false,
      isActive: false,
    },
  });

  const allMeditations = [meditation1, meditation2, meditation3, inactiveMeditation];

  console.log({ meditation1, meditation2, meditation3, inactiveMeditation });

  // --- User Meditation Activities ---
  const createUserMeditationActivities = async (userId: number, numActivities: number) => {
    const userMeditationPairs = new Set<string>();
    const activitiesToCreate: { userId: number; meditationId: number; completedAt: Date; }[] = [];

    for (let i = 0; i < numActivities; i++) {
      const randomMeditation = allMeditations[Math.floor(Math.random() * allMeditations.length)];
      const pairKey = `${userId}-${randomMeditation.id}`;

      if (!userMeditationPairs.has(pairKey)) {
        userMeditationPairs.add(pairKey);
        const randomDaysAgo = Math.floor(Math.random() * 365 * 2) + 1; // Up to 2 years of history
        activitiesToCreate.push({
          userId: userId,
          meditationId: randomMeditation.id,
          completedAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
        });
      }
    }
    await prisma.userMeditationActivity.createMany({ data: activitiesToCreate, skipDuplicates: true });
  };

  await createUserMeditationActivities(freeUser.id, 20);
  await createUserMeditationActivities(premiumUser.id, 50);
  await createUserMeditationActivities(userWithHistory.id, 100);

  // --- Broadcasts ---
  const broadcast1 = await prisma.broadcast.create({
    data: {
      title: 'New Guided Series',
      message: 'Check out our new meditations.',
      type: 'AUDIO',
      mediaId: audioMedia1.id,
      scheduledAt: new Date(new Date().setDate(new Date().getDate() - 1)),
      createdById: adminUser.id,
      audience: 'ALL',
    },
  });

  const broadcast2 = await prisma.broadcast.create({
    data: {
      title: 'Welcome to Premium',
      message: 'Enjoy exclusive content!',
      type: 'TEXT',
      scheduledAt: new Date(new Date().setDate(new Date().getDate() - 2)),
      createdById: adminUser.id,
      audience: 'PREMIUM',
    },
  });

  const broadcast3 = await prisma.broadcast.create({
    data: {
      title: 'Upcoming Event',
      message: 'Join our live session next week.',
      type: 'TEXT',
      scheduledAt: new Date(new Date().setDate(new Date().getDate() + 7)),
      createdById: adminUser.id,
      audience: 'ALL',
    },
  });

  const broadcast4 = await prisma.broadcast.create({
    data: {
      title: 'Mindfulness Challenge',
      message: 'Join our 7-day mindfulness challenge starting next Monday!',
      type: 'TEXT',
      scheduledAt: new Date(new Date().setDate(new Date().getDate() - 14)),
      createdById: adminUser.id,
      audience: 'FREE',
    },
  });

  const broadcast5 = await prisma.broadcast.create({
    data: {
      title: 'Video Update',
      message: 'Watch our latest video on mindful living.',
      type: 'VIDEO',
      mediaId: videoMedia?.id,
      scheduledAt: new Date(new Date().setDate(new Date().getDate() - 20)),
      createdById: adminUser.id,
      audience: 'ALL',
    },
  });

  const allBroadcasts = [broadcast1, broadcast2, broadcast3, broadcast4, broadcast5];

  console.log({ broadcast1, broadcast2, broadcast3, broadcast4, broadcast5 });

  // --- Broadcast Receipts ---
  const createBroadcastReceipts = async (userId: number, numReceipts: number) => {
    const userBroadcastPairs = new Set<string>();
    const receiptsToCreate: { broadcastId: number; userId: number; sentAt: Date; openedAt?: Date; }[] = [];

    for (let i = 0; i < numReceipts; i++) {
      const randomBroadcast = allBroadcasts[Math.floor(Math.random() * allBroadcasts.length)];
      const pairKey = `${randomBroadcast.id}-${userId}`;

      if (!userBroadcastPairs.has(pairKey)) {
        userBroadcastPairs.add(pairKey);
        const randomDaysAgo = Math.floor(Math.random() * 365) + 1; // Up to 1 year
        receiptsToCreate.push({
          broadcastId: randomBroadcast.id,
          userId: userId,
          sentAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
          openedAt: Math.random() > 0.3 ? new Date(new Date().setDate(new Date().getDate() - randomDaysAgo + 1)) : undefined, // 70% chance of being opened
        });
      }
    }
    await prisma.broadcastReceipt.createMany({ data: receiptsToCreate, skipDuplicates: true });
  };

  await createBroadcastReceipts(freeUser.id, 20);
  await createBroadcastReceipts(premiumUser.id, 40);
  await createBroadcastReceipts(userWithHistory.id, 80);

  // --- Group Sessions ---
  const session1 = await prisma.groupSession.create({
    data: {
      title: 'Evening Reflection Circle',
      description: 'Guided group meditation',
      startTime: new Date(new Date().setDate(new Date().getDate() + 1)),
      endTime: new Date(new Date().setDate(new Date().getDate() + 1)),
      timezone: 'Asia/Kathmandu',
      zoomUrl: 'https://zoom.us/j/1234567890',
      isPremiumOnly: true,
      createdById: adminUser.id,
    },
  });

  const session2 = await prisma.groupSession.create({
    data: {
      title: 'Morning Group Practice',
      description: 'A session to start your day with intention.',
      startTime: new Date(new Date().setDate(new Date().getDate() - 1)),
      endTime: new Date(new Date().setDate(new Date().getDate() - 1)),
      timezone: 'America/New_York',
      zoomUrl: 'https://zoom.us/j/0987654321',
      isPremiumOnly: false,
      createdById: adminUser.id,
    },
  });

  const session3 = await prisma.groupSession.create({
    data: {
      title: 'Mid-day Mindfulness',
      description: 'A short break to reset your day.',
      startTime: new Date(new Date().setDate(new Date().getDate() + 2)),
      endTime: new Date(new Date().setDate(new Date().getDate() + 2)),
      timezone: 'Europe/London',
      zoomUrl: 'https://zoom.us/j/1122334455',
      isPremiumOnly: false,
      createdById: adminUser.id,
    },
  });

  const session4 = await prisma.groupSession.create({
    data: {
      title: 'Past Premium Workshop',
      description: 'An exclusive workshop for premium members.',
      startTime: new Date(new Date().setDate(new Date().getDate() - 30)),
      endTime: new Date(new Date().setDate(new Date().getDate() - 30)),
      timezone: 'Europe/Berlin',
      zoomUrl: 'https://zoom.us/j/pastpremium',
      isPremiumOnly: true,
      createdById: adminUser.id,
    },
  });

  const allSessions = [session1, session2, session3, session4];

  console.log({ session1, session2, session3, session4 });

  // --- Group Session Attendance ---
  const createSessionAttendance = async (userId: number, numAttendances: number) => {
    const userSessionPairs = new Set<string>();
    const attendancesToCreate: { sessionId: number; userId: number; joinedAt?: Date; }[] = [];

    for (let i = 0; i < numAttendances; i++) {
      const randomSession = allSessions[Math.floor(Math.random() * allSessions.length)];
      const pairKey = `${randomSession.id}-${userId}`;

      if (!userSessionPairs.has(pairKey)) {
        userSessionPairs.add(pairKey);
        const randomDaysAgo = Math.floor(Math.random() * 365) + 1; // Up to 1 year
        attendancesToCreate.push({
          sessionId: randomSession.id,
          userId: userId,
          joinedAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
        });
      }
    }
    await prisma.groupSessionAttendance.createMany({ data: attendancesToCreate, skipDuplicates: true });
  };

  await createSessionAttendance(freeUser.id, 10);
  await createSessionAttendance(premiumUser.id, 25);
  await createSessionAttendance(userWithHistory.id, 50);

  // --- Notifications ---
  const createNotifications = async (userId: number, numNotifications: number) => {
    for (let i = 0; i < numNotifications; i++) {
      const randomDaysAgo = Math.floor(Math.random() * 365) + 1; // Up to 1 year
      const notificationType = Math.random() > 0.6 ? 'PUSH' : (Math.random() > 0.5 ? 'INAPP' : 'EMAIL');
      await prisma.notification.create({
        data: {
          userId: userId,
          type: notificationType,
          title: `Notification ${i + 1}`,
          body: `This is a ${notificationType} notification for user ${userId} from ${randomDaysAgo} days ago.`,
          sentAt: new Date(new Date().setDate(new Date().getDate() - randomDaysAgo)),
          openedAt: Math.random() > 0.4 ? new Date(new Date().setDate(new Date().getDate() - randomDaysAgo + 1)) : undefined, // 60% chance of being opened
        },
      });
    }
  };

  await createNotifications(freeUser.id, 20);
  await createNotifications(premiumUser.id, 50);
  await createNotifications(userWithHistory.id, 100);

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });