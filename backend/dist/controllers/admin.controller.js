"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const admin_service_1 = __importDefault(require("../services/admin.service"));
const adminController = {
    signin: async (req, res, next) => {
        try {
            const input = req.body;
            const result = await admin_service_1.default.signin(input);
            res.status(200).json((0, response_1.createResponse)(true, 'Admin login successful', result));
        }
        catch (error) {
            next(error);
        }
    },
    getUsers: async (req, res, next) => {
        try {
            const query = req.query.query;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const result = await admin_service_1.default.getUsers(query, page, limit);
            res.status(200).json((0, response_1.createResponse)(true, 'Users fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    grantPromo: async (req, res, next) => {
        try {
            const userId = parseInt(req.params.id);
            const input = req.body;
            const result = await admin_service_1.default.grantPromo(userId, input);
            res.status(200).json((0, response_1.createResponse)(true, 'Promo granted successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    sendPasswordReset: async (req, res, next) => {
        try {
            const userId = parseInt(req.params.id);
            const result = await admin_service_1.default.sendPasswordReset(userId);
            res.status(200).json((0, response_1.createResponse)(true, 'Password reset email sent', result));
        }
        catch (error) {
            next(error);
        }
    },
    createDeck: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.createDeck(req.body);
            res.status(201).json((0, response_1.createResponse)(true, 'Deck created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getDecks: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.getDecks();
            res.status(200).json((0, response_1.createResponse)(true, 'Decks fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    updateDeck: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.updateDeck(id, req.body);
            res.status(200).json((0, response_1.createResponse)(true, 'Deck updated successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    createCard: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.createCard(req.body, req.file);
            res.status(201).json((0, response_1.createResponse)(true, 'Card created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    uploadMedia: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.uploadMedia(req.file);
            res.status(200).json((0, response_1.createResponse)(true, 'Media uploaded successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    createGuidance: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.createGuidance(req.body, req.file);
            res.status(201).json((0, response_1.createResponse)(true, 'Guidance created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getGuidance: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.getGuidance();
            res.status(200).json((0, response_1.createResponse)(true, 'Guidance fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getGuidanceMetrics: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.getGuidanceMetrics(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Guidance metrics fetched', result));
        }
        catch (error) {
            next(error);
        }
    },
    updateGuidance: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.updateGuidance(id, req.body);
            res.status(200).json((0, response_1.createResponse)(true, 'Guidance updated successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    deleteGuidance: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.deleteGuidance(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Guidance deleted successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    createMeditation: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.createMeditation(req.body, req.file);
            res.status(201).json((0, response_1.createResponse)(true, 'Meditation created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getMeditations: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.getMeditations();
            res.status(200).json((0, response_1.createResponse)(true, 'Meditations fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    updateMeditation: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.updateMeditation(id, req.body);
            res.status(200).json((0, response_1.createResponse)(true, 'Meditation updated successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    deleteMeditation: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.deleteMeditation(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Meditation deleted successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    createBroadcast: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.createBroadcast(req.body, req.file);
            res.status(201).json((0, response_1.createResponse)(true, 'Broadcast created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getBroadcasts: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.getBroadcasts();
            res.status(200).json((0, response_1.createResponse)(true, 'Broadcasts fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getBroadcastMetrics: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.getBroadcastMetrics(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Broadcast metrics fetched', result));
        }
        catch (error) {
            next(error);
        }
    },
    updateBroadcast: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.updateBroadcast(id, req.body);
            res.status(200).json((0, response_1.createResponse)(true, 'Broadcast updated successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    deleteBroadcast: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.deleteBroadcast(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Broadcast deleted successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    createSession: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.createSession(req.body);
            res.status(201).json((0, response_1.createResponse)(true, 'Session created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getSessions: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.getSessions();
            res.status(200).json((0, response_1.createResponse)(true, 'Sessions fetched successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    updateSession: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.updateSession(id, req.body);
            res.status(200).json((0, response_1.createResponse)(true, 'Session updated successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    deleteSession: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.deleteSession(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Session deleted successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getSessionRsvps: async (req, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const result = await admin_service_1.default.getSessionRsvps(id);
            res.status(200).json((0, response_1.createResponse)(true, 'Session RSVPs fetched', result));
        }
        catch (error) {
            next(error);
        }
    },
    getOverviewAnalytics: async (req, res, next) => {
        try {
            const result = await admin_service_1.default.getOverviewAnalytics();
            res.status(200).json((0, response_1.createResponse)(true, 'Overview analytics fetched', result));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = adminController;
//# sourceMappingURL=admin.controller.js.map