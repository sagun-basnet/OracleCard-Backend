"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createResponse = void 0;
const createResponse = (success, message, data, error) => ({
    success,
    message,
    ...(data && { data }),
    ...(error && { error }),
    timestamp: new Date().toISOString(),
});
exports.createResponse = createResponse;
//# sourceMappingURL=response.js.map