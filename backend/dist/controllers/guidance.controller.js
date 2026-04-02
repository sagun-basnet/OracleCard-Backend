"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const guidance_service_1 = __importDefault(require("../services/guidance.service"));
const guidanceController = {
    getTodaysGuidance: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const guidance = await guidance_service_1.default.getTodaysGuidance(userId);
            res.status(200).json((0, response_1.createResponse)(true, 'Todays guidance fetched successfully', guidance));
        }
        catch (error) {
            next(error);
        }
    },
    getGuidanceArchive: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const archive = await guidance_service_1.default.getGuidanceArchive(userId, limit, cursor);
            res.status(200).json((0, response_1.createResponse)(true, 'Guidance archive fetched successfully', archive));
        }
        catch (error) {
            next(error);
        }
    },
    createReceipt: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const guidanceId = parseInt(req.params.id);
            const { openedAt } = req.body;
            const result = await guidance_service_1.default.createReceipt(userId, guidanceId, openedAt);
            res.status(200).json((0, response_1.createResponse)(true, 'Receipt created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = guidanceController;
//# sourceMappingURL=guidance.controller.js.map