# Profile APIs

This document outlines the APIs related to user profiles. The profile contains additional information about the user, such as their bio, timezone, and notification preferences.

## User Journey

A typical user journey for profiles would be:
1.  After a user signs up, a profile is automatically created for them with default values.
2.  The user can view their profile information using the `GET /profile` endpoint.
3.  The user can update their profile information, such as their name, bio, and timezone, using the `PATCH /profile` endpoint.

---

## 1. `GET /profile`

**Purpose:** To fetch the profile information of the currently logged-in user. This includes their bio, timezone, and other personal details.

**Endpoint:** `/api/v1/profile`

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
  "message": "Profile fetched successfully",
  "data": {
    "id": "number",
    "userId": "number",
    "timezone": "string | null",
    "bio": "string | null",
    "pushEnabled": "boolean",
    "user": {
      "id": "number",
      "email": "string",
      "name": "string | null",
      "role": "string",
      "createdAt": "string (ISO Date)",
      "updatedAt": "string (ISO Date)"
    }
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized:** If no token or invalid token is provided.
*   **404 Not Found:** If the user's profile does not exist.
*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
curl -X GET -H "Authorization: Bearer <your_jwt_token>" http://localhost:3000/api/v1/profile
```

---

## 2. `PATCH /profile`

**Purpose:** To allow a user to update their profile information. This can include their name, bio, timezone, and push notification settings.

**Endpoint:** `/api/v1/profile`

**Method:** `PATCH`

**Authentication:** Required (JWT Token in `Authorization` header)

**Request Body:**

```json
{
  "name": "string?",
  "timezone": "string?",
  "bio": "string?",
  "pushEnabled": "boolean?"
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
  "message": "Profile updated successfully",
  "data": {
    "id": "number",
    "userId": "number",
    "timezone": "string | null",
    "bio": "string | null",
    "pushEnabled": "boolean"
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
curl -X PATCH -H "Content-Type: application/json" -H "Authorization: Bearer <your_jwt_token>" -d '{
    "name": "Updated User Name",
    "timezone": "Europe/London",
    "pushEnabled": true
}' http://localhost:3000/api/v1/profile
```

---

## 3. `POST /profile` (Legacy)

**Purpose:** This endpoint was previously used to create or update a user's profile. It has been replaced by the `PATCH /profile` endpoint for updates, and profile creation is now automatic on signup. This endpoint is maintained for backward compatibility.

**Endpoint:** `/api/v1/profile`

**Method:** `POST`

**Authentication:** Required (JWT Token in `Authorization` header)

**Request Body:**

```json
{
  "timezone": "string" (optional, e.g., "Asia/Kathmandu"),
  "bio": "string" (optional)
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
  "message": "Profile created/updated successfully",
  "data": {
    "id": "number",
    "userId": "number",
    "timezone": "string | null",
    "bio": "string | null"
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
    "timezone": "America/New_York",
    "bio": "A passionate developer."
}' http://localhost:3000/api/v1/profile
```
