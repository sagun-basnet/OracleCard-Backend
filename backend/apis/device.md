# Device APIs

This document outlines the APIs related to managing user devices for push notifications.

## User Journey

A typical user journey for device registration would be:
1.  When the user logs into the app, the app gets a device token from the operating system (e.g., Android, iOS).
2.  The app then sends this token to the backend using the `POST /device/register` endpoint to register the device for push notifications.
3.  If the user logs out or wants to stop receiving notifications on a particular device, the app can use the `POST /device/unregister` endpoint to remove the device from the list of notification recipients.

---

## 1. `POST /device/register`

**Purpose:** To register a user's device to receive push notifications. This is essential for sending timely updates, announcements, and other important information to the user.

**Endpoint:** `/api/v1/device/register`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**Request Body:**

```json
{
  "platform": "ANDROID | IOS | WEB",
  "token": "string (fcm-token-string)"
}
```

**Request Headers:**

```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Device registered successfully",
  "data": {
    "id": "number",
    "userId": "number",
    "platform": "string",
    "token": "string",
    "createdAt": "string (ISO Date)",
    "lastUsedAt": "string (ISO Date)"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **400 Bad Request (Validation Error):** If request body is invalid.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <your_jwt_token>" -d '{
    "platform": "ANDROID",
    "token": "some_fcm_token_string_for_android"
}' http://localhost:3000/api/v1/device/register
```

---

## 2. `POST /device/unregister`

**Purpose:** To unregister a user's device from receiving push notifications. This is useful when a user logs out or wishes to no longer receive notifications on a specific device.

**Endpoint:** `/api/v1/device/unregister`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**Request Body:**

```json
{
  "token": "string (fcm-token-string)"
}
```

**Request Headers:**

```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Device unregistered successfully",
  "data": null,
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **400 Bad Request (Validation Error):** If request body is invalid.
*   **404 Not Found:** If the device token is not found for the user.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <your_jwt_token>" -d '{
    "token": "some_fcm_token_string_to_unregister"
}' http://localhost:3000/api/v1/device/unregister
```
