"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const meditations_service_1 = __importDefault(require("../services/meditations.service"));
const meditationsController = {
    getMeditations: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const q = req.query.q;
            const visibility = req.query.visibility;
            const meditations = await meditations_service_1.default.getMeditations(userId, limit, cursor, q, visibility);
            res.status(200).json((0, response_1.createResponse)(true, 'Meditations fetched successfully', meditations));
        }
        catch (error) {
            next(error);
        }
    },
    getMeditation: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const meditationId = parseInt(req.params.id);
            const meditation = await meditations_service_1.default.getMeditation(userId, meditationId);
            res.status(200).json((0, response_1.createResponse)(true, 'Meditation fetched successfully', meditation));
        }
        catch (error) {
            next(error);
        }
    },
    getMeditationDownloadUrl: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const meditationId = parseInt(req.params.id);
            const downloadUrl = await meditations_service_1.default.getMeditationDownloadUrl(userId, meditationId);
            res.status(200).json((0, response_1.createResponse)(true, 'Download URL fetched successfully', downloadUrl));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = meditationsController;
//# sourceMappingURL=meditations.controller.js.map