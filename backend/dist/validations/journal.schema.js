"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateJournalEntrySchema = exports.createJournalEntrySchema = void 0;
const zod_1 = require("zod");
exports.createJournalEntrySchema = zod_1.z.object({
    content: zod_1.z.string().min(1, 'Content cannot be empty'),
    promptId: zod_1.z.number().int().positive().optional(),
});
exports.updateJournalEntrySchema = zod_1.z.object({
    content: zod_1.z.string().min(1, 'Content cannot be empty'),
});
//# sourceMappingURL=journal.schema.js.map