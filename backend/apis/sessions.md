# Group Sessions APIs

This document outlines the APIs related to group sessions, which are live, scheduled events that users can attend.

## User Journey

A typical user journey for group sessions would be:
1.  The user browses the list of upcoming sessions using the `GET /sessions` endpoint.
2.  The user finds a session they are interested in and RSVPs to it using the `POST /sessions/:id/rsvp` endpoint.
3.  If the user changes their mind, they can cancel their RSVP using the `POST /sessions/:id/cancel-rsvp` endpoint.
4.  When it's time for the session to start, the user can get the join link (e.g., a Zoom link) using the `GET /sessions/:id/join` endpoint.
5.  After the session is over, the user can view it in their list of past sessions, fetched using the `GET /sessions/past` endpoint.

---

## 1. `GET /sessions`

**Purpose:** To provide a list of upcoming group sessions. This allows users to see what sessions are available and plan which ones to attend.

**Endpoint:** `/api/v1/sessions`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**Query Parameters:**

*   `from` (optional, ISO date string, default: now)
*   `to` (optional, ISO date string, default: +30 days)
*   `limit` (optional, default 20)

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Upcoming sessions fetched successfully",
  "data": {
    "items": [
      {
        "id": 301,
        "title": "Evening Reflection Circle",
        "description": "Guided group meditation",
        "startTime": "2025-09-30T15:00:00Z",
        "endTime": "2025-09-30T16:00:00Z",
        "timezone": "Asia/Kathmandu",
        "isPremiumOnly": true,
        "rsvp": false,
        "canJoin": false
      }
    ]
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" "http://localhost:3000/api/v1/sessions?limit=10" | jq .
```

---

## 2. `POST /sessions/:id/rsvp`

**Purpose:** To allow a user to reserve a spot in a group session. This helps in managing attendance and sending reminders.

**Endpoint:** `/api/v1/sessions/:id/rsvp`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the session.

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "RSVP successful",
  "data": {
    "success": true,
    "rsvp": true
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **403 Forbidden:** If a FREE user tries to RSVP for a PREMIUM session.
*   **404 Not Found:** If the session is not found.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X POST -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/sessions/301/rsvp | jq .
```

---

## 3. `POST /sessions/:id/cancel-rsvp`

**Purpose:** To allow a user to cancel their reservation for a group session. This frees up the spot for other users.

**Endpoint:** `/api/v1/sessions/:id/cancel-rsvp`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the session.

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "RSVP cancelled successfully",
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
curl -X POST -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/sessions/301/cancel-rsvp | jq .
```

---

## 4. `GET /sessions/:id/join`

**Purpose:** To provide the user with the link to join the group session (e.g., a Zoom link). This link is typically available only a few minutes before the session starts.

**Endpoint:** `/api/v1/sessions/:id/join`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**URL Parameters:**

*   `id`: The ID of the session.

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Join link fetched successfully",
  "data": {
    "joinUrl": "https://zoom.us/j/abc123?pwd=...",
    "session": {
      "id": 301,
      "title": "Evening Reflection Circle",
      "startTime": "2025-09-30T15:00:00Z",
      "endTime": "2025-09-30T16:00:00Z"
    }
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **403 Forbidden:** If the user has not RSVPd, or if the session is not within the join window.
*   **404 Not Found:** If the session is not found.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/sessions/301/join | jq .
```

---

## 5. `GET /sessions/past`

**Purpose:** To provide the user with a list of the group sessions they have attended in the past.

**Endpoint:** `/api/v1/sessions/past`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**Query Parameters:**

*   `limit` (optional, default 20)
*   `cursor` (optional, for pagination)

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Past sessions fetched successfully",
  "data": {
    "items": [
      {
        "id": 300,
        "title": "Morning Group Practice",
        "startTime": "2025-09-28T07:00:00Z",
        "endTime": "2025-09-28T08:00:00Z",
        "attended": true
      }
    ],
    "nextCursor": "eyJpZCI6MzAwfQ== | null"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" "http://localhost:3000/api/v1/sessions/past?limit=10" | jq .
```