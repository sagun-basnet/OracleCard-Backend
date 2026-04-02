"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unregisterDeviceSchema = exports.registerDeviceSchema = void 0;
const zod_1 = require("zod");
exports.registerDeviceSchema = zod_1.z.object({
    platform: zod_1.z.enum(['ANDROID', 'IOS', 'WEB']),
    token: zod_1.z.string().min(1, 'Device token cannot be empty'),
});
exports.unregisterDeviceSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Device token cannot be empty'),
});
//# sourceMappingURL=device.schema.js.map