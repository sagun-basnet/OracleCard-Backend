"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const api_routes_1 = __importDefault(require("./routes/api.routes"));
const error_middleware_1 = require("./middlewares/error.middleware");
const response_1 = require("./utils/response");
const logger_1 = require("./utils/logger");
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../.env') });
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use((0, cors_1.default)({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        logger_1.logger.response(req.method, req.originalUrl, res.statusCode, duration);
    });
    logger_1.logger.request(req.method, req.originalUrl, req.ip);
    next();
});
app.get('/health', (_req, res) => {
    res.status(200).json({
        timestamp: new Date().toISOString(),
        message: 'API is healthy!',
        status: 'success',
    });
});
app.use('/api/v1', api_routes_1.default);
app.use((_req, res) => {
    res.status(404).json((0, response_1.createResponse)(false, 'Route not found'));
});
app.use(error_middleware_1.errorHandler);
app.listen(PORT, () => {
    logger_1.logger.info(`Server is running on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map