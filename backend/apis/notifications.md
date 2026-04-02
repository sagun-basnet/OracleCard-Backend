# Notifications APIs

This document outlines the APIs related to notifications, which are used to communicate with users through various channels like in-app messages, push notifications, and emails.

## User-Facing APIs

### User Journey

A typical user journey for notifications would be:
1.  The user receives a push notification on their device.
2.  The user opens the app and sees a list of notifications in their inbox, fetched using the `GET /notifications` endpoint.
3.  The user taps on a notification to view its content.
4.  The app then marks the notification as read using the `POST /notifications/:id/open` endpoint.

---

### 1. `GET /notifications`

**Purpose:** To fetch the user's notification inbox, showing a list of all the notifications they have received.

**Endpoint:** `/api/v1/notifications`

**Method:** `GET`

**Authentication:** Required

**Query Parameters:**

*   `limit` (optional, default: 20)
*   `cursor` (optional, for pagination)

**Success Response (200 OK):**

```json
{
  "items": [
    {
      "id": 9101,
      "type": "INAPP",
      "title": "Welcome to Premium",
      "body": "Your features are unlocked.",
      "sentAt": "2025-10-12T04:10:00Z",
      "openedAt": null
    },
    {
      "id": 9100,
      "type": "PUSH",
      "title": "Today’s Guidance",
      "body": "Tap to read today’s message.",
      "sentAt": "2025-10-12T03:00:00Z",
      "openedAt": "2025-10-12T03:05:10Z"
    }
  ],
  "nextCursor": null,
  "unreadCount": 1
}
```

---

### 2. `POST /notifications/:id/open`

**Purpose:** To mark a specific notification as read. This is triggered when the user opens a notification from their inbox.

**Endpoint:** `/api/v1/notifications/:id/open`

**Method:** `POST`

**Authentication:** Required

**Success Response (200 OK):**

```json
{ "success": true }
```

---

### 3. Device Registration

**Purpose:** To register or unregister a device for push notifications. This is covered in detail in the `device.md` file.

*   `POST /device/register`
*   `POST /device/unregister`

---

## Admin & System APIs

These APIs are used by the admin to send notifications to users.

### 4. `POST /admin/notifications/preview-targets`

**Purpose:** To allow an admin to see how many users will receive a notification before it is sent. This is useful for targeting specific user segments.

**Endpoint:** `/api/v1/admin/notifications/preview-targets`

**Method:** `POST`

**Authentication:** Admin Required

**Request Body:**

```json
{
  "segment": "ALL | FREE | PREMIUM",
  "filters": {
    "activeSinceDays": 7,
    "hasDevice": true,
    "timezoneIn": ["Asia/Kathmandu"]
  }
}
```

**Success Response (200 OK):**

```json
{ "estimatedUsers": 1240 }
```

---

### 5. `POST /admin/notifications/send`

**Purpose:** To send a notification to a specific segment of users. The notification can be sent through various channels like push notifications and in-app messages.

**Endpoint:** `/api/v1/admin/notifications/send`

**Method:** `POST`

**Authentication:** Admin Required

**Request Body:**

```json
{
  "segment": "ALL | FREE | PREMIUM",
  "channels": ["PUSH", "INAPP"],
  "title": "New meditation",
  "body": "Listen to 'Morning Calm' now.",
  "deepLink": "app://meditations/101",
  "scheduleAt": "2025-10-13T09:00:00",
  "filters": { "hasDevice": true }
}
```

**Success Response (200 OK):**

```json
{ "jobId": "notif_20251013_0900_all", "scheduled": true }
```

---

### 6. `GET /admin/notifications/jobs/:jobId`

**Purpose:** To check the status of a notification job that has been scheduled or is in the process of being sent.

**Endpoint:** `/api/v1/admin/notifications/jobs/:jobId`

**Method:** `GET`

**Authentication:** Admin Required

**Success Response (200 OK):**

```json
{ "jobId": "notif_20251013_0900_all", "state": "QUEUED|RUNNING|DONE|FAILED", "sent": 1180, "failed": 60 }
```