"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = __importDefault(require("../controllers/auth.controller"));
const validate_middleware_1 = require("../middlewares/validate.middleware");
const auth_schema_1 = require("../validations/auth.schema");
const router = (0, express_1.Router)();
router.post('/signup', (0, validate_middleware_1.validate)(auth_schema_1.registerSchema), auth_controller_1.default.signup);
router.post('/signin', (0, validate_middleware_1.validate)(auth_schema_1.loginSchema), auth_controller_1.default.signin);
router.post('/request-reset', (0, validate_middleware_1.validate)(auth_schema_1.requestResetSchema), auth_controller_1.default.requestReset);
router.post('/reset-password', (0, validate_middleware_1.validate)(auth_schema_1.resetPasswordSchema), auth_controller_1.default.resetPasswordWithOtp);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map