"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfileSchema = exports.createProfileSchema = void 0;
const zod_1 = require("zod");
exports.createProfileSchema = zod_1.z.object({
    timezone: zod_1.z.string().optional(),
    bio: zod_1.z.string().optional(),
});
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().optional(),
    timezone: zod_1.z.string().optional(),
    bio: zod_1.z.string().optional(),
    pushEnabled: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=profile.schema.js.map