"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const notifications_schema_1 = require("../validations/notifications.schema");
const notifications_controller_1 = __importDefault(require("../controllers/notifications.controller"));
const router = (0, express_1.Router)();
router.get('/', auth_middleware_1.authMiddleware, notifications_controller_1.default.getNotifications);
router.post('/:id/open', auth_middleware_1.authMiddleware, notifications_controller_1.default.openNotification);
const adminRouter = (0, express_1.Router)();
adminRouter.use(auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware);
adminRouter.post('/preview-targets', (0, validate_middleware_1.validate)(notifications_schema_1.previewTargetsSchema), notifications_controller_1.default.previewTargets);
adminRouter.post('/send', (0, validate_middleware_1.validate)(notifications_schema_1.sendNotificationSchema), notifications_controller_1.default.sendNotification);
adminRouter.get('/jobs/:jobId', notifications_controller_1.default.getJobStatus);
router.use('/admin', adminRouter);
exports.default = router;
//# sourceMappingURL=notifications.routes.js.map