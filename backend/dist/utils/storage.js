"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.activeGetMediaUrl = exports.activeStorageConfig = exports.getS3MediaUrl = exports.s3StorageConfig = exports.getMediaUrl = exports.localStorageConfig = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.localStorageConfig = {
    destination: function (req, file, cb) {
        let dir = 'uploads/';
        if (file.mimetype.startsWith('image')) {
            dir += 'images/';
        }
        else if (file.mimetype.startsWith('audio')) {
            dir += 'audio/';
        }
        else {
            dir += 'documents/';
        }
        fs_1.default.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path_1.default.extname(file.originalname));
    }
};
const getMediaUrl = (filePath) => {
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    return `${baseUrl}/${filePath}`;
};
exports.getMediaUrl = getMediaUrl;
exports.s3StorageConfig = {};
const getS3MediaUrl = (key) => {
    return `https://your-s3-bucket.s3.amazonaws.com/${key}`;
};
exports.getS3MediaUrl = getS3MediaUrl;
exports.activeStorageConfig = exports.localStorageConfig;
exports.activeGetMediaUrl = exports.getMediaUrl;
//# sourceMappingURL=storage.js.map