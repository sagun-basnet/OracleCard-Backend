"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.previewTargetsSchema = exports.sendNotificationSchema = exports.sessionUpdateSchema = exports.sessionCreateSchema = exports.broadcastUpdateSchema = exports.broadcastCreateSchema = exports.meditationUpdateSchema = exports.meditationCreateSchema = exports.guidanceUpdateSchema = exports.guidanceCreateSchema = exports.cardSchema = exports.deckUpdateSchema = exports.deckCreateSchema = exports.grantPromoSchema = exports.adminSigninSchema = void 0;
const zod_1 = require("zod");
exports.adminSigninSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
exports.grantPromoSchema = zod_1.z.object({
    code: zod_1.z.string(),
});
exports.deckCreateSchema = zod_1.z.object({
    name: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.deckUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.cardSchema = zod_1.z.object({
    deckId: zod_1.z.number().int(),
    message: zod_1.z.string(),
    title: zod_1.z.string().optional(),
    imageUrl: zod_1.z.string().url().optional(),
    visibility: zod_1.z.enum(['FREE', 'PREMIUM']).optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.guidanceCreateSchema = zod_1.z.object({
    title: zod_1.z.string(),
    message: zod_1.z.string(),
    audioUrl: zod_1.z.string().url().optional(),
    visibility: zod_1.z.enum(['FREE', 'PREMIUM']).optional(),
    scheduleAt: zod_1.z.string().datetime().optional(),
});
exports.guidanceUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    message: zod_1.z.string().optional(),
    audioUrl: zod_1.z.string().url().optional(),
    visibility: zod_1.z.enum(['FREE', 'PREMIUM']).optional(),
    scheduleAt: zod_1.z.string().datetime().optional(),
});
exports.meditationCreateSchema = zod_1.z.object({
    title: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    audioUrl: zod_1.z.string().url(),
    visibility: zod_1.z.enum(['FREE', 'PREMIUM']).optional(),
    isDownloadable: zod_1.z.boolean().optional(),
});
exports.meditationUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    audioUrl: zod_1.z.string().url().optional(),
    visibility: zod_1.z.enum(['FREE', 'PREMIUM']).optional(),
    isDownloadable: zod_1.z.boolean().optional(),
});
exports.broadcastCreateSchema = zod_1.z.object({
    title: zod_1.z.string(),
    message: zod_1.z.string().optional(),
    type: zod_1.z.enum(['AUDIO', 'VIDEO', 'TEXT']).optional(),
    mediaUrl: zod_1.z.string().url().optional(),
    scheduleAt: zod_1.z.string().datetime().optional(),
    audience: zod_1.z.enum(['ALL', 'FREE', 'PREMIUM']).optional(),
});
exports.broadcastUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    message: zod_1.z.string().optional(),
    type: zod_1.z.enum(['AUDIO', 'VIDEO', 'TEXT']).optional(),
    mediaUrl: zod_1.z.string().url().optional(),
    scheduleAt: zod_1.z.string().datetime().optional(),
    audience: zod_1.z.enum(['ALL', 'FREE', 'PREMIUM']).optional(),
});
exports.sessionCreateSchema = zod_1.z.object({
    title: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    startTime: zod_1.z.string().datetime(),
    endTime: zod_1.z.string().datetime(),
    timezone: zod_1.z.string().optional(),
    zoomUrl: zod_1.z.string().url(),
    isPremiumOnly: zod_1.z.boolean().optional(),
});
exports.sessionUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    startTime: zod_1.z.string().datetime().optional(),
    endTime: zod_1.z.string().datetime().optional(),
    timezone: zod_1.z.string().optional(),
    zoomUrl: zod_1.z.string().url().optional(),
    isPremiumOnly: zod_1.z.boolean().optional(),
});
exports.sendNotificationSchema = zod_1.z.object({
    segment: zod_1.z.enum(['ALL', 'FREE', 'PREMIUM']),
    channels: zod_1.z.array(zod_1.z.enum(['PUSH', 'INAPP', 'EMAIL'])).optional(),
    title: zod_1.z.string(),
    body: zod_1.z.string(),
    deepLink: zod_1.z.string().url().optional(),
    scheduleAt: zod_1.z.string().datetime().optional(),
    filters: zod_1.z.object({
        hasDevice: zod_1.z.boolean().optional(),
    }).optional(),
});
exports.previewTargetsSchema = zod_1.z.object({
    segment: zod_1.z.enum(['ALL', 'FREE', 'PREMIUM']),
    filters: zod_1.z.object({
        activeSinceDays: zod_1.z.number().int().positive().optional(),
        hasDevice: zod_1.z.boolean().optional(),
        timezoneIn: zod_1.z.array(zod_1.z.string()).optional(),
    }).optional(),
});
//# sourceMappingURL=admin.schema.js.map