"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const profile_service_1 = __importDefault(require("../services/profile.service"));
const profileController = {
    createOrUpdateProfile: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const profileData = req.body;
            const profile = await profile_service_1.default.createOrUpdateProfile(userId, profileData);
            res.status(200).json((0, response_1.createResponse)(true, 'Profile created/updated successfully', profile));
        }
        catch (error) {
            next(error);
        }
    },
    updateProfile: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const updateData = req.body;
            const profile = await profile_service_1.default.updateProfile(userId, updateData);
            res.status(200).json((0, response_1.createResponse)(true, 'Profile updated successfully', profile));
        }
        catch (error) {
            next(error);
        }
    },
    getProfile: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const profile = await profile_service_1.default.getProfile(userId);
            res.status(200).json((0, response_1.createResponse)(true, 'Profile fetched successfully', profile));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = profileController;
//# sourceMappingURL=profile.controller.js.map