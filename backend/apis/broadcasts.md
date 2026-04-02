# Broadcasts APIs

This document outlines the APIs related to broadcasts, which are messages sent to users by the admin. These can be used for announcements, new content notifications, and other communications.

## User Journey

A typical user journey for broadcasts would be:
1.  The user receives a notification about a new broadcast.
2.  The user opens the app and views the list of broadcasts using the `GET /broadcasts` endpoint.
3.  The user selects a broadcast to view its details using the `GET /broadcasts/:id` endpoint.
4.  When the user opens a broadcast, the app marks it as read using the `POST /broadcasts/:id/receipt` endpoint.

---

## 1. `GET /broadcasts`

**Purpose:** To fetch a list of broadcasts for the user. This can be used to display a feed of announcements or messages in the app.

**Endpoint:** `/api/v1/broadcasts`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**Query Parameters:**

*   `limit` (optional, default 20)
*   `cursor` (optional, for pagination)
*   `from` / `to` (optional, ISO dates)
*   `type` (optional, `AUDIO`, `VIDEO`, `TEXT`)

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Broadcasts fetched successfully",
  "data": {
    "items": [
      {
        "id": 501,
        "title": "New Guided Series",
        "message": "Check out our new meditations.",
        "type": "AUDIO",
        "hasMedia": true,
        "createdAt": "2025-09-29T12:00:00Z",
        "unread": true
      },
      {
        "id": 500,
        "title": "Welcome",
        "message": "Glad to have you here!",
        "type": "TEXT",
        "hasMedia": false,
        "createdAt": "2025-09-20T10:00:00Z",
        "unread": false
      }
    ],
    "nextCursor": "eyJpZCI6NTAwfQ== | null"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" "http://localhost:3000/api/v1/broadcasts?limit=10" | jq .
```

---

## 2. `GET /broadcasts/:id`

**Purpose:** To fetch the detailed content of a specific broadcast, including any associated media like audio or video.

**Endpoint:** `/api/v1/broadcasts/:id`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the broadcast.

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Broadcast fetched successfully",
  "data": {
    "id": 501,
    "title": "New Guided Series",
    "message": "Check out our new meditations.",
    "type": "AUDIO",
    "media": {
      "type": "AUDIO",
      "url": "https://cdn.example.com/.../file.mp3"
    },
    "createdAt": "2025-09-29T12:00:00Z"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **404 Not Found:** If the broadcast is not found.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/broadcasts/501 | jq .
```

---

## 3. `POST /broadcasts/:id/receipt`

**Purpose:** To mark a broadcast as read by the user. This helps in keeping track of which broadcasts the user has already seen.

**Endpoint:** `/api/v1/broadcasts/:id/receipt`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the broadcast.

**Request Body:**

```json
{
  "openedAt": "2025-09-30T07:00:00Z"   // optional; server sets now if absent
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
  "message": "Receipt created successfully",
  "data": {
    "success": true
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <your_jwt_token>" -d '{
    "openedAt": "2025-09-30T07:00:00Z"
}' http://localhost:3000/api/v1/broadcasts/501/receipt | jq .
```