"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const chalk_1 = __importDefault(require("chalk"));
const log = console.log;
exports.logger = {
    info: (message, ...args) => {
        log(chalk_1.default.blue('[INFO]'), message, ...args);
    },
    success: (message, ...args) => {
        log(chalk_1.default.green('[SUCCESS]'), message, ...args);
    },
    warn: (message, ...args) => {
        log(chalk_1.default.yellow('[WARN]'), message, ...args);
    },
    error: (message, ...args) => {
        log(chalk_1.default.red('[ERROR]'), message, ...args);
    },
    debug: (message, ...args) => {
        if (process.env.NODE_ENV === 'development') {
            log(chalk_1.default.magenta('[DEBUG]'), message, ...args);
        }
    },
    request: (method, url, ip) => {
        log(chalk_1.default.cyan('[REQUEST]'), `${method} ${url}`, ip ? `from ${ip}` : '');
    },
    response: (method, url, statusCode, duration) => {
        const statusColor = statusCode >= 500 ? 'red' : statusCode >= 400 ? 'yellow' : 'green';
        log(chalk_1.default.cyan('[RESPONSE]'), `${method} ${url} ${chalk_1.default[statusColor](statusCode)} - ${duration}ms`);
    },
};
//# sourceMappingURL=logger.js.map