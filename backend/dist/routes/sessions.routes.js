"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const sessions_controller_1 = __importDefault(require("../controllers/sessions.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/', sessions_controller_1.default.getUpcomingSessions);
router.post('/:id/rsvp', sessions_controller_1.default.rsvp);
router.post('/:id/cancel-rsvp', sessions_controller_1.default.cancelRsvp);
router.get('/:id/join', sessions_controller_1.default.getJoinLink);
router.get('/past', sessions_controller_1.default.getPastSessions);
exports.default = router;
//# sourceMappingURL=sessions.routes.js.map