# Journal API

This document outlines the API endpoints for managing journal entries and prompts.

---

## Create Journal Entry

Creates a new journal entry and links it to a specific journal prompt.

- **Endpoint:** `/api/v1/journal/`
- **Method:** `POST`
- **Authentication:** Required (User Token)

### Request Body

- `content` (string, required): The text content of the journal entry.
- `promptId` (number, required): The ID of the `JournalPrompt` this entry is for.

### Example Request Body

```json
{
  "content": "This is my journal entry responding to the daily prompt.",
  "promptId": 29
}
```

### Example `curl` Command

```bash
curl -X POST http://localhost:3000/api/v1/journal/ \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <YOUR_USER_TOKEN>" \
-d '{"content": "This is my journal entry responding to the daily prompt.", "promptId": 29}'
```

### Example Success Response (201 Created)

```json
{
    "success": true,
    "message": "Journal entry created successfully",
    "data": {
        "entryId": 1439,
        "status": "ACTIVE",
        "expiresAt": null
    },
    "timestamp": "2025-11-05T10:20:00.000Z"
}
```