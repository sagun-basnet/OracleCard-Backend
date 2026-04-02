import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import journalService from '../services/journal.service';
import { CreateJournalEntryInput } from '../validations/journal.schema';

const journalController = {
  getTodaysPrompt: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }
      const prompt = await journalService.getTodaysPrompt(userId);

      res.status(200).json(createResponse(true, 'Prompt fetched successfully', prompt));
    } catch (error) {
      next(error);
    }
  },

  createJournalEntry: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const entryData: CreateJournalEntryInput = req.body;
      const result = await journalService.createJournalEntry(userId, entryData);

      res.status(201).json(createResponse(true, 'Journal entry created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getJournalEntries: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const cursor = req.query.cursor ? parseInt(req.query.cursor as string) : undefined;

      const entries = await journalService.getJournalEntries(userId, limit, cursor);

      res.status(200).json(createResponse(true, 'Journal entries fetched successfully', entries));
    } catch (error) {
      next(error);
    }
  },

  getJournalEntry: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const entryId = parseInt(req.params.id);
      const entry = await journalService.getJournalEntry(userId, entryId);

      res.status(200).json(createResponse(true, 'Journal entry fetched successfully', entry));
    } catch (error) {
      next(error);
    }
  },

  updateJournalEntry: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const entryId = parseInt(req.params.id);
      const { content } = req.body as { content: string };

      const updatedEntry = await journalService.updateJournalEntry(userId, entryId, content);

      res.status(200).json(createResponse(true, 'Journal entry updated successfully', updatedEntry));
    } catch (error) {
      next(error);
    }
  },

  deleteJournalEntry: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User ID not found in request'));
      }

      const entryId = parseInt(req.params.id);
      const result = await journalService.deleteJournalEntry(userId, entryId);

      res.status(200).json(createResponse(true, 'Journal entry deleted successfully', result));
    } catch (error) {
      next(error);
    }
  },
};

export default journalController;
