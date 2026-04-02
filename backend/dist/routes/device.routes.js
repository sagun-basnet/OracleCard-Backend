"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const device_schema_1 = require("../validations/device.schema");
const device_controller_1 = __importDefault(require("../controllers/device.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.post('/register', (0, validate_middleware_1.validate)(device_schema_1.registerDeviceSchema), device_controller_1.default.registerDevice);
router.post('/unregister', (0, validate_middleware_1.validate)(device_schema_1.unregisterDeviceSchema), device_controller_1.default.unregisterDevice);
exports.default = router;
//# sourceMappingURL=device.routes.js.map