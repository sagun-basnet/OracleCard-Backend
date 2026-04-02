"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const broadcasts_controller_1 = __importDefault(require("../controllers/broadcasts.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/', broadcasts_controller_1.default.getBroadcasts);
router.get('/:id', broadcasts_controller_1.default.getBroadcast);
router.post('/:id/receipt', broadcasts_controller_1.default.createReceipt);
exports.default = router;
//# sourceMappingURL=broadcasts.routes.js.map