import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createJournalEntrySchema, updateJournalEntrySchema } from '../validations/journal.schema';
import journalController from '../controllers/journal.controller';

const router = Router();

router.use(authMiddleware); // All routes in this router require authentication

router.get('/prompt/today', journalController.getTodaysPrompt);
router.post('/', validate(createJournalEntrySchema), journalController.createJournalEntry);
router.get('/', journalController.getJournalEntries);
router.get('/:id', journalController.getJournalEntry);
router.patch('/:id', validate(updateJournalEntrySchema), journalController.updateJournalEntry);
router.delete('/:id', journalController.deleteJournalEntry);

export default router;
