"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const sessions_service_1 = __importDefault(require("../services/sessions.service"));
const sessionsController = {
    getUpcomingSessions: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const from = req.query.from ? new Date(req.query.from) : new Date();
            const to = req.query.to ? new Date(req.query.to) : new Date(new Date().setDate(new Date().getDate() + 30));
            const limit = parseInt(req.query.limit) || 20;
            const sessions = await sessions_service_1.default.getUpcomingSessions(userId, from, to, limit);
            res.status(200).json((0, response_1.createResponse)(true, 'Upcoming sessions fetched successfully', sessions));
        }
        catch (error) {
            next(error);
        }
    },
    rsvp: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const sessionId = parseInt(req.params.id);
            const result = await sessions_service_1.default.rsvp(userId, sessionId);
            res.status(200).json((0, response_1.createResponse)(true, 'RSVP successful', result));
        }
        catch (error) {
            next(error);
        }
    },
    cancelRsvp: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const sessionId = parseInt(req.params.id);
            const result = await sessions_service_1.default.cancelRsvp(userId, sessionId);
            res.status(200).json((0, response_1.createResponse)(true, 'RSVP cancelled successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getJoinLink: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const sessionId = parseInt(req.params.id);
            const result = await sessions_service_1.default.getJoinLink(userId, sessionId);
            res.status(200).json((0, response_1.createResponse)(true, 'Join link fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getPastSessions: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const sessions = await sessions_service_1.default.getPastSessions(userId, limit, cursor);
            res.status(200).json((0, response_1.createResponse)(true, 'Past sessions fetched successfully', sessions));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = sessionsController;
//# sourceMappingURL=sessions.controller.js.map