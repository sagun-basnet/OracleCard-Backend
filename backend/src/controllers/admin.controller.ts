import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createResponse } from '../utils/response';
import adminService from '../services/admin.service';
import { AdminSigninInput, GrantPromoInput, DeckCreateInput, DeckUpdateInput, CardInput, GuidanceCreateInput, GuidanceUpdateInput, MeditationCreateInput, MeditationUpdateInput, BroadcastCreateInput, BroadcastUpdateInput, SessionCreateInput, SessionUpdateInput } from '../validations/admin.schema';

const adminController = {
  signin: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const input: AdminSigninInput = req.body;
      const result = await adminService.signin(input);
      res.status(200).json(createResponse(true, 'Admin login successful', result));
    } catch (error) {
      next(error);
    }
  },

  getUsers: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const query = req.query.query as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await adminService.getUsers(query, page, limit);
      res.status(200).json(createResponse(true, 'Users fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  grantPromo: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      const input: GrantPromoInput = req.body;
      const result = await adminService.grantPromo(userId, input);
      res.status(200).json(createResponse(true, 'Promo granted successfully', result));
    } catch (error) {
      next(error);
    }
  },

  sendPasswordReset: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      const result = await adminService.sendPasswordReset(userId);
      res.status(200).json(createResponse(true, 'Password reset email sent', result));
    } catch (error) {
      next(error);
    }
  },

  // Decks
  createDeck: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.createDeck(req.body as DeckCreateInput);
      res.status(201).json(createResponse(true, 'Deck created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getDecks: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.getDecks();
      res.status(200).json(createResponse(true, 'Decks fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  updateDeck: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.updateDeck(id, req.body as DeckUpdateInput);
      res.status(200).json(createResponse(true, 'Deck updated successfully', result));
    } catch (error) {
      next(error);
    }
  },

  // Cards
  createCard: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { deckId, message, title, imageUrl, visibility, isActive } = req.body;
      const cardInput: CardInput = {
        deckId: parseInt(deckId as string),
        message,
        title,
        imageUrl,
        visibility,
        isActive: isActive === 'true',
      };
      const result = await adminService.createCard(cardInput, req.file);
      res.status(201).json(createResponse(true, 'Card created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  // Media
  uploadMedia: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.uploadMedia(req.file as Express.Multer.File);
      res.status(200).json(createResponse(true, 'Media uploaded successfully', result));
    } catch (error) {
      next(error);
    }
  },

  // Daily Guidance
  createGuidance: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.createGuidance(req.body as GuidanceCreateInput, req.file);
      res.status(201).json(createResponse(true, 'Guidance created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getGuidance: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.getGuidance();
      res.status(200).json(createResponse(true, 'Guidance fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getGuidanceMetrics: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.getGuidanceMetrics(id);
      res.status(200).json(createResponse(true, 'Guidance metrics fetched', result));
    } catch (error) {
      next(error);
    }
  },

  updateGuidance: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.updateGuidance(id, req.body as GuidanceUpdateInput, req.file);
      res.status(200).json(createResponse(true, 'Guidance updated successfully', result));
    } catch (error) {
      next(error);
    }
  },

  deleteGuidance: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.deleteGuidance(id);
      res.status(200).json(createResponse(true, 'Guidance deleted successfully', result));
    } catch (error) {
      next(error);
    }
  },

  // Meditations
  createMeditation: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { title, description, visibility, isDownloadable } = req.body;
      const meditationInput: MeditationCreateInput = {
        title,
        description,
        audioUrl: req.file ? req.file.path : undefined,
        visibility,
        isDownloadable: isDownloadable === 'true',
      };
      const result = await adminService.createMeditation(meditationInput, req.file);
      res.status(201).json(createResponse(true, 'Meditation created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getMeditations: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.getMeditations();
      res.status(200).json(createResponse(true, 'Meditations fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  updateMeditation: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const { title, description, audioUrl, visibility, isDownloadable } = req.body;
      const meditationUpdateInput: MeditationUpdateInput = {
        title,
        description,
        audioUrl,
        visibility,
        isDownloadable: isDownloadable === 'true',
      };
      const result = await adminService.updateMeditation(id, meditationUpdateInput);
      res.status(200).json(createResponse(true, 'Meditation updated successfully', result));
    } catch (error) {
      next(error);
    }
  },

  deleteMeditation: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.deleteMeditation(id);
      res.status(200).json(createResponse(true, 'Meditation deleted successfully', result));
    } catch (error) {
      next(error);
    }
  },

  // Broadcasts
  createBroadcast: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.createBroadcast(req.body as BroadcastCreateInput, req.file);
      res.status(201).json(createResponse(true, 'Broadcast created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getBroadcasts: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.getBroadcasts();
      res.status(200).json(createResponse(true, 'Broadcasts fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getBroadcastMetrics: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.getBroadcastMetrics(id);
      res.status(200).json(createResponse(true, 'Broadcast metrics fetched', result));
    } catch (error) {
      next(error);
    }
  },

  updateBroadcast: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.updateBroadcast(id, req.body as BroadcastUpdateInput);
      res.status(200).json(createResponse(true, 'Broadcast updated successfully', result));
    } catch (error) {
      next(error);
    }
  },

  deleteBroadcast: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.deleteBroadcast(id);
      res.status(200).json(createResponse(true, 'Broadcast deleted successfully', result));
    } catch (error) {
      next(error);
    }
  },

  // Sessions
  createSession: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.createSession(req.body as SessionCreateInput);
      res.status(201).json(createResponse(true, 'Session created successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getSessions: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.getSessions();
      res.status(200).json(createResponse(true, 'Sessions fetched successfully', result));
    } catch (error) {
      next(error);
    }
  },

  updateSession: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.updateSession(id, req.body as SessionUpdateInput);
      res.status(200).json(createResponse(true, 'Session updated successfully', result));
    } catch (error) {
      next(error);
    }
  },

  deleteSession: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.deleteSession(id);
      res.status(200).json(createResponse(true, 'Session deleted successfully', result));
    } catch (error) {
      next(error);
    }
  },

  getSessionRsvps: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await adminService.getSessionRsvps(id);
      res.status(200).json(createResponse(true, 'Session RSVPs fetched', result));
    } catch (error) {
      next(error);
    }
  },

  // Analytics
  getOverviewAnalytics: async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await adminService.getOverviewAnalytics();
      res.status(200).json(createResponse(true, 'Overview analytics fetched', result));
    } catch (error) {
      next(error);
    }
  },
};

export default adminController;