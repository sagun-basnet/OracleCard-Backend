"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const profile_schema_1 = require("../validations/profile.schema");
const profile_controller_1 = __importDefault(require("../controllers/profile.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.route('/')
    .post((0, validate_middleware_1.validate)(profile_schema_1.createProfileSchema), profile_controller_1.default.createOrUpdateProfile)
    .get(profile_controller_1.default.getProfile)
    .patch((0, validate_middleware_1.validate)(profile_schema_1.updateProfileSchema), profile_controller_1.default.updateProfile);
exports.default = router;
//# sourceMappingURL=profile.routes.js.map