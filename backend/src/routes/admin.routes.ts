import { Router } from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { adminSigninSchema, grantPromoSchema, deckCreateSchema, deckUpdateSchema, cardSchema, guidanceCreateSchema, guidanceUpdateSchema, meditationCreateSchema, meditationUpdateSchema, broadcastCreateSchema, broadcastUpdateSchema, sessionCreateSchema, sessionUpdateSchema, sendNotificationSchema, previewTargetsSchema } from '../validations/admin.schema';
import adminController from '../controllers/admin.controller';
import upload from '../middlewares/upload.middleware';

const router = Router();

// Admin Auth
router.post('/auth/signin', validate(adminSigninSchema), adminController.signin);

// All other admin routes require admin access
router.use(authMiddleware, adminMiddleware);

// Users & Billing
router.get('/users', adminController.getUsers);
router.post('/users/:id/grant-promo', validate(grantPromoSchema), adminController.grantPromo);
router.post('/users/:id/send-password-reset', adminController.sendPasswordReset);

// Decks
router.post('/decks', validate(deckCreateSchema), adminController.createDeck);
router.get('/decks', adminController.getDecks);
router.patch('/decks/:id', validate(deckUpdateSchema), adminController.updateDeck);

// Cards
router.post('/cards', upload.single('image'), validate(cardSchema), adminController.createCard);

// Media
router.post('/media/upload', upload.single('file'), adminController.uploadMedia);

// Daily Guidance
router.post('/guidance', upload.single('audio'), validate(guidanceCreateSchema), adminController.createGuidance);
router.get('/guidance', adminController.getGuidance);
router.get('/guidance/:id/metrics', adminController.getGuidanceMetrics);
router.patch('/guidance/:id', upload.single('audio'), validate(guidanceUpdateSchema), adminController.updateGuidance);
router.delete('/guidance/:id', adminController.deleteGuidance);

// Meditations
router.post('/meditations', upload.single('audio'), validate(meditationCreateSchema), adminController.createMeditation);
router.get('/meditations', adminController.getMeditations);
router.patch('/meditations/:id', upload.single('audio'), validate(meditationUpdateSchema), adminController.updateMeditation);
router.delete('/meditations/:id', adminController.deleteMeditation);

// Broadcasts
router.post('/broadcasts', upload.single('media'), validate(broadcastCreateSchema), adminController.createBroadcast);
router.get('/broadcasts', adminController.getBroadcasts);
router.get('/broadcasts/:id/metrics', adminController.getBroadcastMetrics);
router.patch('/broadcasts/:id', upload.single('media'), validate(broadcastUpdateSchema), adminController.updateBroadcast);
router.delete('/broadcasts/:id', adminController.deleteBroadcast);

// Sessions
router.post('/sessions', validate(sessionCreateSchema), adminController.createSession);
router.get('/sessions', adminController.getSessions);
router.get('/sessions/:id/rsvps', adminController.getSessionRsvps);
router.patch('/sessions/:id', validate(sessionUpdateSchema), adminController.updateSession);
router.delete('/sessions/:id', adminController.deleteSession);



// Analytics
router.get('/analytics/overview', adminController.getOverviewAnalytics);

export default router;
