"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_1 = require("../utils/response");
const oracle_service_1 = __importDefault(require("../services/oracle.service"));
const oracleController = {
    getPullStatus: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const pullStatus = await oracle_service_1.default.getPullStatus(userId);
            res.status(200).json((0, response_1.createResponse)(true, 'Pull status fetched successfully', pullStatus));
        }
        catch (error) {
            next(error);
        }
    },
    pullCard: async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return next(new Error('User ID not found in request'));
            }
            const pulledCard = await oracle_service_1.default.pullCard(userId);
            res.status(200).json((0, response_1.createResponse)(true, 'Card pulled successfully', pulledCard));
        }
        catch (error) {
            next(error);
        }
    },
};
exports.default = oracleController;
//# sourceMappingURL=oracle.controller.js.map