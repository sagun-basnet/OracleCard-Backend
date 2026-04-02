"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const guidance_controller_1 = __importDefault(require("../controllers/guidance.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/today', guidance_controller_1.default.getTodaysGuidance);
router.get('/', guidance_controller_1.default.getGuidanceArchive);
router.post('/:id/receipt', guidance_controller_1.default.createReceipt);
exports.default = router;
//# sourceMappingURL=guidance.routes.js.map