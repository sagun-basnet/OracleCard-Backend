"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const storage_1 = require("../utils/storage");
const storage = multer_1.default.diskStorage(storage_1.activeStorageConfig);
const upload = (0, multer_1.default)({ storage: storage });
exports.default = upload;
//# sourceMappingURL=upload.middleware.js.map