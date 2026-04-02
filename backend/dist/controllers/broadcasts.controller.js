"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const broadcasts_service_1 = __importDefault(require("../services/broadcasts.service"));
const broadcastsController = {
    getBroadcasts: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const from = req.query.from ? new Date(req.query.from) : undefined;
            const to = req.query.to ? new Date(req.query.to) : undefined;
            const type = req.query.type;
            const broadcasts = await broadcasts_service_1.default.getBroadcasts(userId, limit, cursor, from, to, type);
            res.status(200).json((0, response_1.createResponse)(true, 'Broadcasts fetched successfully', broadcasts));
        }
        catch (error) {
            next(error);
        }
    },
    getBroadcast: async (req, res, next) => {
        try {
            const broadcastId = parseInt(req.params.id);
            const broadcast = await broadcasts_service_1.default.getBroadcast(broadcastId);
            res.status(200).json((0, response_1.createResponse)(true, 'Broadcast fetched successfully', broadcast));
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
            const broadcastId = parseInt(req.params.id);
            const { openedAt } = req.body;
            const result = await broadcasts_service_1.default.createReceipt(userId, broadcastId, openedAt);
            res.status(200).json((0, response_1.createResponse)(true, 'Receipt created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = broadcastsController;
//# sourceMappingURL=broadcasts.controller.js.map