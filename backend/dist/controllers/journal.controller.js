"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const journal_service_1 = __importDefault(require("../services/journal.service"));
const journalController = {
    getTodaysPrompt: async (req, res, next) => {
        try {
            const prompt = await journal_service_1.default.getTodaysPrompt();
            res.status(200).json((0, response_1.createResponse)(true, 'Prompt fetched successfully', prompt));
        }
        catch (error) {
            next(error);
        }
    },
    createJournalEntry: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const entryData = req.body;
            const result = await journal_service_1.default.createJournalEntry(userId, entryData);
            res.status(201).json((0, response_1.createResponse)(true, 'Journal entry created successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
    getJournalEntries: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const limit = parseInt(req.query.limit) || 20;
            const cursor = req.query.cursor ? parseInt(req.query.cursor) : undefined;
            const entries = await journal_service_1.default.getJournalEntries(userId, limit, cursor);
            res.status(200).json((0, response_1.createResponse)(true, 'Journal entries fetched successfully', entries));
        }
        catch (error) {
            next(error);
        }
    },
    getJournalEntry: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const entryId = parseInt(req.params.id);
            const entry = await journal_service_1.default.getJournalEntry(userId, entryId);
            res.status(200).json((0, response_1.createResponse)(true, 'Journal entry fetched successfully', entry));
        }
        catch (error) {
            next(error);
        }
    },
    updateJournalEntry: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const entryId = parseInt(req.params.id);
            const { content } = req.body;
            const updatedEntry = await journal_service_1.default.updateJournalEntry(userId, entryId, content);
            res.status(200).json((0, response_1.createResponse)(true, 'Journal entry updated successfully', updatedEntry));
        }
        catch (error) {
            next(error);
        }
    },
    deleteJournalEntry: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const entryId = parseInt(req.params.id);
            const result = await journal_service_1.default.deleteJournalEntry(userId, entryId);
            res.status(200).json((0, response_1.createResponse)(true, 'Journal entry deleted successfully', result));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = journalController;
//# sourceMappingURL=journal.controller.js.map