"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const journal_schema_1 = require("../validations/journal.schema");
const journal_controller_1 = __importDefault(require("../controllers/journal.controller"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authMiddleware);
router.get('/prompt/today', journal_controller_1.default.getTodaysPrompt);
router.post('/', (0, validate_middleware_1.validate)(journal_schema_1.createJournalEntrySchema), journal_controller_1.default.createJournalEntry);
router.get('/', journal_controller_1.default.getJournalEntries);
router.get('/:id', journal_controller_1.default.getJournalEntry);
router.patch('/:id', (0, validate_middleware_1.validate)(journal_schema_1.updateJournalEntrySchema), journal_controller_1.default.updateJournalEntry);
router.delete('/:id', journal_controller_1.default.deleteJournalEntry);
exports.default = router;
//# sourceMappingURL=journal.routes.js.map