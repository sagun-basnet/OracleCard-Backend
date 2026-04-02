"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const notifications_service_1 = __importDefault(require("../services/notifications.service"));
const notificationsController = {
    getNotifications: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const notifications = await notifications_service_1.default.getNotifications(userId, limit, cursor);
            res.status(200).json((0, response_1.createResponse)(true, 'Notifications fetched successfully', notifications));
        }
        catch (error) {
            next(error);
        }
    },
    openNotification: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const notificationId = parseInt(req.params.id);
            const result = await notifications_service_1.default.openNotification(userId, notificationId);
            res.status(200).json((0, response_1.createResponse)(true, 'Notification marked as read', result));
        }
        catch (error) {
            next(error);
        }
    },
    previewTargets: async (req, res, next) => {
        try {
            const input = req.body;
            const result = await notifications_service_1.default.previewTargets(input);
            res.status(200).json((0, response_1.createResponse)(true, 'Target audience estimated', result));
        }
        catch (error) {
            next(error);
        }
    },
    sendNotification: async (req, res, next) => {
        try {
            const input = req.body;
            const result = await notifications_service_1.default.sendNotification(input);
            res.status(200).json((0, response_1.createResponse)(true, 'Notification job created', result));
        }
        catch (error) {
            next(error);
        }
    },
    getJobStatus: async (req, res, next) => {
        try {
            const { jobId } = req.params;
            const result = await notifications_service_1.default.getJobStatus(jobId);
            res.status(200).json((0, response_1.createResponse)(true, 'Job status fetched', result));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = notificationsController;
//# sourceMappingURL=notifications.controller.js.map