# Oracle Card APIs

This document outlines the APIs related to the oracle card feature, which allows users to pull a card for daily guidance and inspiration.

## User Journey

A typical user journey for the oracle card feature would be:
1.  The user opens the app and navigates to the oracle card section.
2.  The app checks if the user is allowed to pull a card today using the `GET /oracle/pull/today` endpoint.
3.  If the user is allowed, they can tap a button to pull a card.
4.  The app then calls the `POST /oracle/pull` endpoint to get a random card for the user.
5.  The card is then displayed to the user.

---

## 1. `GET /oracle/pull/today`

**Purpose:** To check if the user is eligible to pull a card today. Free users are typically limited to one pull per day, while premium users may have unlimited pulls.

**Endpoint:** `/api/v1/oracle/pull/today`

**Method:** `GET`

**Authentication:** Required (JWT Token in `Authorization` header)

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Pull status fetched successfully",
  "data": {
    "allowed": true,
    "remaining": 1,
    "lastPulledAt": "2025-09-30T03:55:12Z | null"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **404 Not Found:** If the user is not found.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/oracle/pull/today | jq .
```

---

## 2. `POST /oracle/pull`

**Purpose:** To allow the user to pull a random oracle card. The backend selects a card from the active deck and returns its details to the user.

**Endpoint:** `/api/v1/oracle/pull`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**Request Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Card pulled successfully",
  "data": {
    "card": {
      "id": 42,
      "title": "The Sun",
      "message": "Positive energy awaits.",
      "imageUrl": "https://cdn.example.com/media/abc.jpg | null"
    },
    "pulledAt": "2025-09-30T04:06:30Z"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **404 Not Found:** If no active cards are found.
*   **429 Too Many Requests:** If a free user has already pulled a card today.

    ```json
    {
      "success": false,
      "message": "You have reached your daily limit. Next reset is at <ISO Date>",
      "error": {
        "code": "DAILY_LIMIT_REACHED"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X POST -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/oracle/pull | jq .
```
