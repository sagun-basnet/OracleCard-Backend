# App-Backend Integration Guide (flow.md)

Hey App Dev,

I've put together this guide to walk you through how to use the backend APIs for the Oracle Card app. Think of this as the story of how a user interacts with our services, from their first sign-up to becoming a premium user.

Every API call needs a JWT token for authentication unless specified otherwise. You'll get this token on sign-up or sign-in. Send it in the `Authorization` header like this: `Authorization: Bearer <your_jwt_token>`.

Let's get started.

---

## Section 1: The First-Time User (Onboarding)

This is the journey for a user who has just downloaded the app.

**1. User Signs Up**
*   **When:** The user fills out the registration form and hits "Sign Up".
*   **API Call:** `POST /api/v1/auth/signup`
*   **Payload:** `{ "name": "string", "email": "string", "password": "string" }`
*   **What Happens:** We'll create a new user account. On success, you'll get back the `user` object and, most importantly, a `token` (JWT).
*   **Your Action:** **You must save this token securely on the device.** You'll also get the user's plan status (`FREE` by default). Navigate the user to the home screen.
*   **Error Handling:** If you get a 400 error, it's likely because the email is already in use. Display a friendly message.

**2. Registering for Push Notifications**
*   **When:** Immediately after the first successful login.
*   **API Call:** `POST /api/v1/device/register`
*   **Payload:** `{ "platform": "ANDROID | IOS | WEB", "token": "<the-fcm-or-apns-token>" }`
*   **What Happens:** This tells our server where to send push notifications for this user. It's crucial for engagement.
*   **Your Action:** Get the device token from the OS and send it to us. This should be done silently in the background.

**3. Setting Up Their Profile (Optional)**
*   **When:** You can prompt the user to complete their profile after signup.
*   **API Call:** To pre-fill the form, you can `GET /api/v1/profile`. To save their changes, use `PATCH /api/v1/profile`.
*   **Payload (for PATCH):** `{ "name": "string", "timezone": "string", "bio": "string" }`
*   **What Happens:** This updates the user's personal information.

---

## Section 2: The Returning User

**1. User Signs In**
*   **When:** A returning user opens the app and goes to the login screen.
*   **API Call:** `POST /api/v1/auth/signin`
*   **Payload:** `{ "email": "string", "password": "string" }`
*   **What Happens:** We validate their credentials. On success, you get back the `user` object and a new `token`.
*   **Your Action:** Securely store the new token, replacing the old one. Check the `plan` field in the response to know if they are `FREE` or `PREMIUM` and unlock UI features accordingly.

**2. Refreshing Push Notification Token**
*   **When:** Every time the user logs in or opens the app.
*   **API Call:** `POST /api/v1/device/register`
*   **What Happens:** The OS-provided device token can change. Calling this on every app start ensures we always have the latest one.

**3. User Forgets Password**
*   **Step A: Request OTP:** User provides their email.
    *   **API Call:** `POST /api/v1/auth/request-reset`
    *   **Payload:** `{ "email": "string" }`
    *   **What Happens:** We send an OTP to their email.
*   **Step B: Reset Password:** User enters the OTP and a new password.
    *   **API Call:** `POST /api/v1/auth/reset-password`
    *   **Payload:** `{ "email": "string", "otp": "string", "newPassword": "string" }`
    *   **What Happens:** If the OTP is valid, we update their password and give you a new `token` to log them in automatically.

---

## Section 3: The Core App Experience

These are the features the user will interact with regularly.

**1. The Home Screen**
*   **When:** When the user lands on the main dashboard.
*   **API Calls:** You should make these two calls to populate the screen:
    1.  `GET /api/v1/guidance/today`: Fetches the daily guidance message.
    2.  `GET /api/v1/oracle/pull/today`: Checks if the user is allowed to pull a card. The response `allowed: true` means you should enable the "Pull Card" button.

**2. Drawing an Oracle Card**
*   **When:** User taps the "Pull a Card" button.
*   **API Call:** `POST /api/v1/oracle/pull`
*   **What Happens:** We'll return a random card with its message and image.
*   **Error Handling:** For a **Free user** who has already pulled a card, you will get a `429 Too Many Requests` error. This is your cue to show a paywall/prompt to upgrade to Premium for unlimited pulls.

**3. Journaling**
*   **When:** User navigates to the Journal section.
*   **API Calls:**
    *   `GET /api/v1/journal/prompt/today`: To get the daily writing prompt.
    *   `GET /api/v1/journal`: To list their past entries.
*   **Creating an Entry:**
    *   **API Call:** `POST /api/v1/journal`
    *   **Payload:** `{ "content": "string", "promptId": number }`
    *   **What Happens:** For **Free users**, the entry is saved as `EPHEMERAL` and will be deleted after 24 hours. For **Premium users**, it's saved as `ACTIVE` (permanent).
*   **Editing/Deleting (Premium Only):**
    *   **API Calls:** `PATCH /api/v1/journal/:id` and `DELETE /api/v1/journal/:id`. Hide these UI options for Free users.

**4. Meditations Library**
*   **When:** User goes to the Meditations screen.
*   **API Call:** `GET /api/v1/meditations`
*   **What Happens:** You get a list of all meditations. For Free users, pay attention to the `locked: true` flag. You should display a lock icon on these items.
*   **Playing a Meditation:**
    *   **API Call:** `GET /api/v1/meditations/:id`
    *   **What Happens:** If the meditation is free or the user is Premium, the response will contain the `media.streamUrl`. If it's a locked meditation for a Free user, the `streamUrl` will be missing. This is your cue to show a paywall.
*   **Downloading (Premium Only):**
    *   **API Call:** `POST /api/v1/meditations/:id/download`. This returns a temporary, secure URL for the audio file.

**5. Group Sessions**
*   **When:** User navigates to the Sessions screen.
*   **API Calls:**
    *   `GET /api/v1/sessions`: To get a list of upcoming sessions.
    *   `POST /api/v1/sessions/:id/rsvp`: When a user RSVPs. If a Free user tries to RSVP for a premium-only session, you'll get a `403 Forbidden` error. Use this to show an upgrade prompt.
    *   `POST /api/v1/sessions/:id/cancel-rsvp`: To cancel an RSVP.
    *   `GET /api/v1/sessions/:id/join`: Call this when the user wants to join. The "Join" button should only be active a few minutes before the session `startTime`. If they can join, you'll get a `joinUrl`.
    *   `GET /api/v1/sessions/past`: To show the user a history of sessions they attended.

**6. In-App Messages (Broadcasts & Notifications)**
*   **When:** User opens their inbox or a notification.
*   **API Calls:**
    *   `GET /api/v1/notifications`: Fetches the personal notification inbox (e.g., "Your subscription is expiring").
    *   `GET /api/v1/broadcasts`: Fetches public announcements sent by admins.
    *   When a user taps to open either a notification or a broadcast, you should call the corresponding "receipt" endpoint to mark it as read:
        *   `POST /api/v1/notifications/:id/open`
        *   `POST /api/v1/broadcasts/:id/receipt`

---

## Section 4: Becoming a Premium User

This is the flow for a Free user upgrading their plan.

1.  **Display Plans:**
    *   **When:** User taps a "Go Premium" button.
    *   **API Call:** `GET /api/v1/billing/plans`. This gives you the available plans and their prices to display.
2.  **Initiate Checkout:**
    *   **When:** User chooses a plan and taps "Subscribe".
    *   **API Call:** `POST /api/v1/billing/checkout`
    *   **Payload:** `{ "planId": number, "provider": "RAZORPAY" }`
    *   **What Happens:** We create an order with Razorpay and send you the `orderId` and `publicKey`. You will use these to initialize the Razorpay payment SDK.
3.  **Confirm Payment:**
    *   **When:** The Razorpay SDK successfully completes a payment on the client-side.
    *   **API Call:** `POST /api/v1/billing/confirm`
    *   **Payload:** `{ "planId": number, "razorpayOrderId": "...", "razorpayPaymentId": "...", "razorpaySignature": "..." }`
    *   **What Happens:** We verify the payment with Razorpay. On success, we activate the user's premium subscription.
    *   **Your Action:** Show a "Welcome to Premium!" message and update the UI to unlock all features. You may need to refresh the user's token or profile data.
4.  **Managing Subscription:**
    *   **API Call:** `GET /api/v1/billing/subscription`: To show the user their current plan status and next billing date.
    *   **API Call:** `PATCH /api/v1/billing/subscription` with `{ "cancelAtPeriodEnd": true }`: When the user wants to cancel. Their access will remain until the billing period ends.

---

That covers all the user-facing flows. Let me know if you have any questions!

- Your Backend Dev