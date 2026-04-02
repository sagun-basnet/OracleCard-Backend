"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const oracle_controller_1 = __importDefault(require("../controllers/oracle.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/pull/today', oracle_controller_1.default.getPullStatus);
router.post('/pull', oracle_controller_1.default.pullCard);
exports.default = router;
//# sourceMappingURL=oracle.routes.js.map