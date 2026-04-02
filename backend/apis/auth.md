# Authentication APIs

This document outlines the APIs related to user authentication, including signing up, signing in, and resetting passwords.

## User Journey

A typical user journey would be:
1.  A new user signs up using the `POST /auth/signup` endpoint.
2.  The user then signs in using the `POST /auth/signin` endpoint to get an authentication token.
3.  This token is then used to access other parts of the application.
4.  If the user forgets their password, they can use the `POST /auth/request-reset` endpoint to get a password reset OTP.
5.  Finally, they can reset their password using the `POST /auth/reset-password` endpoint with the OTP.

---

## 1. `POST /auth/signup`

**Purpose:** To allow a new user to create an account in the application.

**Endpoint:** `/api/v1/auth/signup`

**Method:** `POST`

**Request Body:**

```json
{
  "email": "string",
  "password": "string",
  "name": "string" (optional)
}
```

**Request Headers:**

```
Content-Type: application/json
```

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "number",
      "email": "string",
      "name": "string",
      "role": "string",
      "createdAt": "string (ISO Date)",
      "updatedAt": "string (ISO Date)"
    },
    "token": "string (JWT)"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **400 Bad Request (Validation Error):**

    ```json
    {
      "success": false,
      "message": "Validation error",
      "error": {
        "details": [
          {
            "field": "string",
            "message": "string"
          }
        ]
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **400 Bad Request (Email already exists):**

    ```json
    {
      "success": false,
      "message": "Email already exists",
      "error": {
        "code": "error"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **500 Internal Server Error:**

    ```json
    {
      "success": false,
      "message": "Internal server error",
      "error": {
        "message": "string (only in development)",
        "stack": "string (only in development)"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

**Example `curl` command:**

```bash
curl -X POST -H "Content-Type: application/json" -d '{
    "email": "test_signup@example.com",
    "password": "securepassword",
    "name": "Signup User"
}' http://localhost:3000/api/v1/auth/signup
```

---

## 2. `POST /auth/signin`

**Purpose:** To allow an existing user to log in and get an authentication token. This token is required to access other protected APIs.

**Endpoint:** `/api/v1/auth/signin`

**Method:** `POST`

**Request Body:**

```json
{
  "email": "string",
  "password": "string"
}
```

**Request Headers:**

```
Content-Type: application/json
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "number",
      "name": "string",
      "plan": "string (FREE | PREMIUM)",
      "timezone": "string (e.g., Asia/Kathmandu)"
    },
    "token": "string (JWT)"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **401 Unauthorized (Invalid credentials):**

    ```json
    {
      "success": false,
      "message": "Invalid credentials",
      "error": {
        "code": "error"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **400 Bad Request (Validation Error):**

    ```json
    {
      "success": false,
      "message": "Validation error",
      "error": {
        "details": [
          {
            "field": "string",
            "message": "string"
          }
        ]
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **500 Internal Server Error:**

    ```json
    {
      "success": false,
      "message": "Internal server error",
      "error": {
        "message": "string (only in development)",
        "stack": "string (only in development)"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

**Example `curl` command:**

```bash
curl -X POST -H "Content-Type: application/json" -d '{
    "email": "admin@example.com",
    "password": "password123"
}' http://localhost:3000/api/v1/auth/signin
```

---

## 3. `POST /auth/request-reset`

**Purpose:** To allow a user who has forgotten their password to request a password reset One-Time Password (OTP). The OTP is sent to the user's registered email address.

**Endpoint:** `/api/v1/auth/request-reset`

**Method:** `POST`

**Request Body:**

```json
{
  "email": "string"
}
```

**Request Headers:**

```
Content-Type: application/json
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "OTP sent to email!",
  "data": null,
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **404 Not Found:** If no user is found with the provided email.

    ```json
    {
      "success": false,
      "message": "There is no user with that email address.",
      "error": {
        "code": "error"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **500 Internal Server Error:** If there's an issue sending the email.

    ```json
    {
      "success": false,
      "message": "There was an error sending the email. Try again later!",
      "error": {
        "code": "error"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

**Example `curl` command:**

```bash
curl -X POST -H "Content-Type: application/json" -d '{
    "email": "user@example.com"
}' http://localhost:3000/api/v1/auth/request-reset
```

---

## 4. `POST /auth/reset-password`

**Purpose:** To allow a user to reset their password using the OTP they received in their email.

**Endpoint:** `/api/v1/auth/reset-password`

**Method:** `POST`

**Request Body:**

```json
{
  "email": "string",
  "otp": "string",
  "newPassword": "string",
  "newPasswordConfirm": "string"
}
```

**Request Headers:**

```
Content-Type: application/json
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": {
    "user": {
      "id": "number",
      "email": "string",
      "name": "string",
      "role": "string",
      "createdAt": "string (ISO Date)",
      "updatedAt": "string (ISO Date)"
    },
    "token": "string (JWT)"
  },
  "timestamp": "string (ISO Date)"
}
```

**Error Responses:**

*   **400 Bad Request (Validation Error):** If passwords do not match or are too short.

    ```json
    {
      "success": false,
      "message": "Passwords do not match",
      "error": {
        "details": [
          {
            "field": "newPasswordConfirm",
            "message": "Passwords do not match"
          }
        ]
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **400 Bad Request (Invalid/Expired OTP):**

    ```json
    {
      "success": false,
      "message": "OTP is invalid or has expired",
      "error": {
        "code": "error"
      },
      "timestamp": "string (ISO Date)"
    }
    ```

*   **500 Internal Server Error:** For unexpected errors.

**Example `curl` command:**

```bash
# First, request a password reset to get an OTP (see POST /auth/request-reset above)
# Then, use the OTP in the request body:

curl -X POST -H "Content-Type: application/json" -d '{
    "email": "user@example.com",
    "otp": "123456",
    "newPassword": "newsecurepassword123",
    "newPasswordConfirm": "newsecurepassword123"
}' http://localhost:3000/api/v1/auth/reset-password
```
