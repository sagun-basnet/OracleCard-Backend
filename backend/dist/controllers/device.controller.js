"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const device_service_1 = __importDefault(require("../services/device.service"));
const deviceController = {
    registerDevice: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const deviceData = req.body;
            const device = await device_service_1.default.registerDevice(userId, deviceData);
            res.status(200).json((0, response_1.createResponse)(true, 'Device registered successfully', device));
        }
        catch (error) {
            next(error);
        }
    },
    unregisterDevice: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const { token } = req.body;
            const result = await device_service_1.default.unregisterDevice(userId, token);
            res.status(200).json((0, response_1.createResponse)(true, result.message));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = deviceController;
//# sourceMappingURL=device.controller.js.map