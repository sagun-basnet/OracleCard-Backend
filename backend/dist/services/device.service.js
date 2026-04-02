"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const AppError_1 = require("../utils/AppError");
const deviceService = {
    async registerDevice(userId, deviceData) {
        const { platform, token } = deviceData;
        const existingDevice = await prismaClient_1.default.deviceToken.findFirst({
            where: {
                userId: userId,
                platform: platform,
            },
        });
        if (existingDevice) {
            const updatedDevice = await prismaClient_1.default.deviceToken.update({
                where: { id: existingDevice.id },
                data: { token: token, lastUsedAt: new Date() },
            });
            return updatedDevice;
        }
        else {
            const newDevice = await prismaClient_1.default.deviceToken.create({
                data: {
                    userId: userId,
                    platform: platform,
                    token: token,
                    lastUsedAt: new Date(),
                },
            });
            return newDevice;
        }
    },
    async unregisterDevice(userId, token) {
        const deletedDevice = await prismaClient_1.default.deviceToken.deleteMany({
            where: {
                userId: userId,
                token: token,
            },
        });
        if (deletedDevice.count === 0) {
            throw new AppError_1.AppError(404, 'error', 'Device token not found for this user.');
        }
        return { message: 'Device unregistered successfully' };
    },
};
exports.default = deviceService;
//# sourceMappingURL=device.service.js.map