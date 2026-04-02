import * as admin from 'firebase-admin';
import { AppError } from '../utils/AppError';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

if (!serviceAccount) {
  console.warn('Firebase service account key not found, push notifications will be disabled.');
} else {
    try {
        const serviceAccountJson = JSON.parse(serviceAccount);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccountJson),
        });
    } catch (error) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Make sure it's a valid JSON string.", error);
    }
}

const fcmService = {
  async sendPushNotification(token: string, title: string, body: string, data?: { [key: string]: string }) {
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
    } catch (error) {
      console.error('Error sending message:', error);
      throw new AppError(500, 'error', 'Failed to send push notification');
    }
  },
};

export default fcmService;
