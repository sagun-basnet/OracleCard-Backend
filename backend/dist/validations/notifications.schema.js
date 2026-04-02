"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNotificationSchema = exports.previewTargetsSchema = void 0;
const zod_1 = require("zod");
exports.previewTargetsSchema = zod_1.z.object({
    segment: zod_1.z.enum(['ALL', 'FREE', 'PREMIUM']),
    filters: zod_1.z.object({
        activeSinceDays: zod_1.z.number().int().positive().optional(),
        hasDevice: zod_1.z.boolean().optional(),
        timezoneIn: zod_1.z.array(zod_1.z.string()).optional(),
    }).optional(),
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
//# sourceMappingURL=notifications.schema.js.map