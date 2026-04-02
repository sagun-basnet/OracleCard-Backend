"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const admin = __importStar(require("firebase-admin"));
const AppError_1 = require("../utils/AppError");
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
if (!serviceAccount) {
    console.warn('Firebase service account key not found, push notifications will be disabled.');
}
else {
    try {
        const serviceAccountJson = JSON.parse(serviceAccount);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccountJson),
        });
    }
    catch (error) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Make sure it's a valid JSON string.", error);
    }
}
const fcmService = {
    async sendPushNotification(token, title, body, data) {
        if (!admin.apps.length) {
            console.warn('Firebase not initialized, skipping push notification.');
            return;
        }
        const message = {
            notification: {
                title,
                body,
            },
            data,
            token,
        };
        try {
            const response = await admin.messaging().send(message);
            console.log('Successfully sent message:', response);
        }
        catch (error) {
            console.error('Error sending message:', error);
            throw new AppError_1.AppError(500, 'error', 'Failed to send push notification');
        }
    },
};
exports.default = fcmService;
//# sourceMappingURL=fcm.service.js.map