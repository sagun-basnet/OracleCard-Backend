# Meditations APIs

This document outlines the APIs related to meditations, which are audio tracks designed to help users relax and focus.

## User Journey

A typical user journey for meditations would be:
1.  The user browses the list of available meditations in the app's library, fetched using the `GET /meditations` endpoint.
2.  The user selects a meditation to view its details, which are fetched using the `GET /meditations/:id` endpoint.
3.  If the meditation is not locked, the user can play the audio stream.
4.  For premium users, they may have the option to download the meditation for offline listening, which is done using the `POST /meditations/:id/download` endpoint.

---

## 1. `GET /meditations`

**Purpose:** To provide a list of all available meditations. This allows users to browse and discover new meditations. The response indicates whether a meditation is locked or unlocked based on the user's subscription status.

**Endpoint:** `/api/v1/meditations`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**Query Parameters:**

*   `limit` (optional, default 20, max 50)
*   `cursor` (optional, for pagination)
*   `q` (optional, search by title)
*   `visibility` (optional, for admin/testing)

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Meditations fetched successfully",
  "data": {
    "items": [
      {
        "id": 101,
        "title": "Morning Calm",
        "durationSec": 420,
        "visibility": "PREMIUM",
        "locked": true
      },
      {
        "id": 102,
        "title": "Focus Breath",
        "durationSec": 300,
        "visibility": "FREE",
        "locked": false
      }
    ],
    "nextCursor": "eyJpZCI6MTAyfQ== | null"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" "http://localhost:3000/api/v1/meditations?limit=10" | jq .
```

---

## 2. `GET /meditations/:id`

**Purpose:** To fetch the details of a specific meditation, including its description and audio stream URL. This is used when a user selects a meditation to listen to.

**Endpoint:** `/api/v1/meditations/:id`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the meditation.

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK - Premium Unlocked):**

```json
{
  "success": true,
  "message": "Meditation fetched successfully",
  "data": {
    "id": 101,
    "title": "Morning Calm",
    "description": "Gently ease into your day.",
    "durationSec": 420,
    "visibility": "PREMIUM",
    "isDownloadable": true,
    "media": {
      "type": "AUDIO",
      "streamUrl": "https://cdn.example.com/.../stream.m3u8"
    }
  },
  "timestamp": "string (ISO Date)"
}
```

**Success Response (200 OK - Free Locked):**

```json
{
  "success": true,
  "message": "Meditation fetched successfully",
  "data": {
    "id": 101,
    "title": "Morning Calm",
    "description": "Gently ease into your day.",
    "durationSec": 420,
    "visibility": "PREMIUM",
    "locked": true,
    "isDownloadable": false
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **404 Not Found:** If the meditation is not found.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/meditations/101 | jq .
```

---

## 3. `POST /meditations/:id/download`

**Purpose:** To provide a premium user with a time-limited URL to download a meditation for offline listening.

**Endpoint:** `/api/v1/meditations/:id/download`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the meditation.

**Request Headers:**

```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Download URL fetched successfully",
  "data": {
    "downloadUrl": "https://cdn.example.com/.../file.mp3?X-Amz-Signature=..."
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **403 Forbidden:** If the user is not PREMIUM.
*   **404 Not Found:** If the meditation or its media is not found.
*   **409 Conflict:** If the meditation is not downloadable.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X POST -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/meditations/101/download | jq .
```