# Module 10 — Admin CMS (V1)

## A) Admin auth

### POST `/admin/auth/signin`

Input:

```json
{ "email": "admin@x.com", "password": "•••••••" }
```

Output:

```json
{ "token": "admin-jwt", "role": "ADMIN" }
```

## B) Media Library (uploads used by Cards / Guidance / Meditations / Broadcasts)

### POST `/admin/media/upload-url`

Purpose: get a **signed PUT URL** for S3/CDN.
Input:

```json
{ "type": "AUDIO|IMAGE|VIDEO|DOCUMENT", "filename": "cover.jpg", "sizeBytes": 123456 }
```

Output:

```json
{ "uploadUrl": "https://...", "cdnUrl": "https://cdn/.../cover.jpg" }
```

## C) Deck & Cards

### POST `/admin/decks`

```json
{ "name": "Main Deck", "description": "V1", "isActive": true }
```

### GET `/admin/decks` → list

### PATCH `/admin/decks/:id` → update

### POST `/admin/cards`

```json
{
  "deckId": <deck_id>,
  "message": "You are supported.",
  "title": "Support",
  "imageUrl": "https://cdn/.../art.jpg",
  "visibility": "FREE|PREMIUM",
  "isActive": true
}
```

## D) Daily Guidance

### POST `/admin/guidance`

```json
{
  "title": "Stay Grounded",
  "message": "Focus on breathing.",
  "audioUrl": "https://cdn/.../today.mp3",
  "visibility": "FREE|PREMIUM",
  "scheduleAt": "2025-10-14T09:00:00"
}
```

### GET `/admin/guidance` → list

### GET `/admin/guidance/:id/metrics`

Output:

```json
{ "delivered": 1284, "opened": 743 }
```

### PATCH `/admin/guidance/:id` → edit

### DELETE `/admin/guidance/:id` → deactivate

## E) Meditations

### POST `/admin/meditations`

```json
{
  "title": "Morning Calm",
  "description": "Gentle start.",
  "audioUrl": "https://cdn/.../calm.mp3",
  "visibility": "PREMIUM",
  "isDownloadable": true
}
```

## F) Broadcasts

### POST `/admin/broadcasts`

```json
{
  "title": "New Moon Message",
  "message": "Tune in tonight.",
  "type": "AUDIO|VIDEO|TEXT",
  "mediaUrl": "https://cdn/.../moon.mp3",
  "scheduleAt": "2025-10-15T20:00:00",
  "audience": "ALL|FREE|PREMIUM"
}
```

### GET `/admin/broadcasts` → list

### GET `/admin/broadcasts/:id/metrics`

```json
{ "sent": 2200, "opened": 890 }
```

### PATCH `/admin/broadcasts/:id` → edit

### DELETE `/admin/broadcasts/:id` → cancel

## G) Sessions (Zoom)

### POST `/admin/sessions`

```json
{
  "title": "Full Moon Circle",
  "description": "Guided group practice",
  "startTime": "2025-10-16T18:00:00Z",
  "endTime": "2025-10-16T19:00:00Z",
  "timezone": "Europe/London",
  "zoomUrl": "https://zoom.us/j/abc123",
  "isPremiumOnly": true
}
```

### GET `/admin/sessions` → list

### GET `/admin/sessions/:id/rsvps?export=csv`

Output (JSON):

```json
{
  "sessionId": <session_id>,
  "count": 86,
  "rows": [
    { "userId": 1, "email": "a@x.com", "joinedAt": "2025-10-16T18:02:11Z" }
  ],
  "csvUrl": "https://cdn/.../rsvps_<session_id>.csv"
}
```

### PATCH `/admin/sessions/:id` → edit

### DELETE `/admin/sessions/:id` → cancel

## H) Users & Billing

### GET `/admin/users?query=…&page=1&limit=20`

Output:

```json
{
  "items": [
    {
      "id": 9,
      "name": "Shreya",
      "email": "shreya@x.com",
      "plan": "PREMIUM|FREE",
      "subscription": { "status": "ACTIVE", "nextBillingDate": "2026-10-12" },
      "activity": {
        "pulls": 42,
        "journals": 18,
        "meditations": 7
      },
      "createdAt": "2025-09-24T10:12:00Z",
      "lastLoginAt": "2025-10-12T04:02:00Z"
    }
  ],
  "total": 1284
}
```

### POST `/admin/users/:id/grant-promo`

```json
{ "code": "WELCOME10" }
```

### POST `/admin/users/:id/send-password-reset`

## I) Basic analytics

### GET `/admin/analytics/overview`

Output:

```json
{
  "totals": { "users": 5400, "premium": 820, "activeToday": 350 },
  "content": { "cards": 108, "meditations": 24, "guidance": 85 },
  "engagement7d": { "pulls": [43,51,58,62,60,75,80], "journals": [12,14,16,18,20,22,25] }
}
```
