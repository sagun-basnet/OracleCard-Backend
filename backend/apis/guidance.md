# Guidance API

This document outlines the API endpoints for accessing daily guidance and the guidance archive.

---

## Get Guidance Archive

Fetches a paginated list of past daily guidances. The visibility of the content is correctly filtered based on the user's subscription plan (i.e., free users will only see free content).

- **Endpoint:** `/api/v1/guidance/`
- **Method:** `GET`
- **Authentication:** Required (User Token)

### Query Parameters

- `limit` (optional): The number of items to return per page. Defaults to `20`.
- `cursor` (optional): The ID of the last item from the previous page, used for pagination.

### Example Request

```bash
curl -X GET 'http://localhost:3000/api/v1/guidance/?limit=10` \
-H 'Authorization: Bearer <YOUR_USER_TOKEN>'
```

### Example Success Response (200 OK)

```json
{
    "success": true,
    "message": "Guidance archive fetched successfully",
    "data": {
        "items": [
            {
                "id": 422,
                "title": "Guidance Title 22",
                "message": "This is a message for guidance 22. It is about free content. It also has an audio.",
                "hasAudio": true,
                "audioUrl": "http://localhost:3000/uploads/audio/shawn.mp3",
                "visibility": "FREE",
                "scheduledAt": "2025-10-30T14:55:28.570Z"
            },
            {
                "id": 437,
                "title": "Guidance Title 37",
                "message": "This is a message for guidance 37. It is about free content. It also has an audio.",
                "hasAudio": true,
                "audioUrl": "http://localhost:3000/uploads/audio/OneRepublic - Counting Stars (Lyrics).mp3",
                "visibility": "FREE",
                "scheduledAt": "2025-09-25T14:55:28.668Z"
            }
        ],
        "nextCursor": 437
    },
    "timestamp": "2025-11-05T10:00:00.000Z"
}
```
