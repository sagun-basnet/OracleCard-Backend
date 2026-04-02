"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const meditations_controller_1 = __importDefault(require("../controllers/meditations.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/', meditations_controller_1.default.getMeditations);
router.get('/:id', meditations_controller_1.default.getMeditation);
router.post('/:id/download', meditations_controller_1.default.getMeditationDownloadUrl);
exports.default = router;
//# sourceMappingURL=meditations.routes.js.map