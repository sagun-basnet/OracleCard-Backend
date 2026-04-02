# Billing & Payments APIs

This document outlines the APIs related to billing and payments, allowing users to subscribe to plans, manage their subscriptions, and view their payment history.

## User Journey

A typical user journey for subscriptions would be:
1.  The user views the available subscription plans using the `GET /billing/plans` endpoint.
2.  After choosing a plan, the user proceeds to checkout using the `POST /billing/checkout` endpoint.
3.  The application then uses the response from the checkout endpoint to interact with the payment provider (e.g., Razorpay).
4.  After a successful payment, the application confirms the subscription using the `POST /billing/confirm` endpoint.
5.  The user can then view their active subscription using the `GET /billing/subscription` endpoint.
6.  The user can choose to cancel their subscription at the end of the current billing period using the `PATCH /billing/subscription` endpoint.
7.  Users can also apply promotional codes using the `POST /billing/redeem` endpoint to get discounts.
8.  Finally, users can view their payment history using the `GET /billing/payments` endpoint.

---

## 1. `GET /billing/plans`

**Purpose:** To fetch the list of available subscription plans (e.g., Monthly, Yearly) and their prices. This is used to display the subscription options to the user.

**Endpoint:** `/api/v1/billing/plans`

**Method:** `GET`

**Authentication:** Required

**Success Response (200 OK):**

```json
{
  "plans": [
    { "id": 1, "name": "Monthly", "interval": "MONTH", "priceCents": 999, "currency": "USD", "freeTrialDays": 0 },
    { "id": 2, "name": "Yearly",  "interval": "YEAR",  "priceCents": 7999, "currency": "USD", "freeTrialDays": 0 }
  ]
}
```

---

## 2. `POST /billing/checkout`

**Purpose:** To initiate the payment process when a user decides to subscribe to a plan. The backend creates an order with the payment provider and returns the necessary details to the frontend to proceed with the payment.

**Endpoint:** `/api/v1/billing/checkout`

**Method:** `POST`

**Authentication:** Required

**Request Body:**

```json
{
  "planId": 2,
  "promoCode": "WELCOME10",
  "provider": "RAZORPAY"
}
```

**Success Response (200 OK):**

```json
{
  "provider": "RAZORPAY",
  "order": {
    "orderId": "order_9A33XWu170gUtm",
    "amountCents": 7199,
    "currency": "USD",
    "notes": { "planId": 2, "promo": "WELCOME10" }
  },
  "publicKey": "rzp_test_xxxxxxxx"
}
```

---

## 3. `POST /billing/confirm`

**Purpose:** To finalize a subscription after the payment has been successfully processed by the payment provider. The frontend sends the payment details to the backend, which then verifies the payment and activates the user's subscription.

**Endpoint:** `/api/v1/billing/confirm`

**Method:** `POST`

**Authentication:** Required

**Request Body (Razorpay):**

```json
{
  "planId": 2,
  "razorpayOrderId":   "order_9A33XWu170gUtm",
  "razorpayPaymentId": "pay_29QQoUBi66xm2f",
  "razorpaySignature": "generated_signature",
  "promoCode": "WELCOME10"
}
```

**Success Response (200 OK):**

```json
{
  "subscriptionId": 55,
  "status": "ACTIVE",
  "currentPeriodStart": "2025-10-12T10:41:00Z",
  "currentPeriodEnd":   "2026-10-12T10:41:00Z"
}
```

---

## 4. `POST /billing/webhook/:provider`

**Purpose:** A server-to-server endpoint for receiving webhooks from payment providers (e.g., Razorpay, Stripe). This is used as a reliable way to get the status of payments and other subscription-related events.

**Endpoint:** `/api/v1/billing/webhook/:provider`

**Method:** `POST`

**Authentication:** None (Webhook signatures are used for verification)

---

## 5. `GET /billing/subscription`

**Purpose:** To allow a user to view their current subscription status, including the plan they are subscribed to and the next billing date. This is typically used in the user's profile or settings screen.

**Endpoint:** `/api/v1/billing/subscription`

**Method:** `GET`

**Authentication:** Required

**Success Response (200 OK):**

```json
{
  "plan": { "id": 2, "name": "Yearly", "interval": "YEAR" },
  "status": "ACTIVE",
  "currentPeriodStart": "2025-10-12T10:41:00Z",
  "currentPeriodEnd":   "2026-10-12T10:41:00Z",
  "cancelAtPeriodEnd": false,
  "nextBillingDate": "2026-10-12"
}
```

---

## 6. `PATCH /billing/subscription`

**Purpose:** To allow a user to cancel their subscription. The subscription will remain active until the end of the current billing period.

**Endpoint:** `/api/v1/billing/subscription`

**Method:** `PATCH`

**Authentication:** Required

**Request Body:**

```json
{ "cancelAtPeriodEnd": true }
```

**Success Response (200 OK):**

```json
{ "success": true }
```

---

## 7. `POST /billing/redeem`

**Purpose:** To allow a user to apply a promotional code to get a discount on their subscription.

**Endpoint:** `/api/v1/billing/redeem`

**Method:** `POST`

**Authentication:** Required

**Request Body:**

```json
{ "code": "WELCOME10" }
```

**Success Response (200 OK):**

```json
{
  "applied": true,
  "discountPercent": 10,
  "discountCents": null,
  "applies": "NEXT_CHECKOUT_OR_NEXT_CYCLE"
}
```

---

## 8. `GET /billing/payments`

**Purpose:** To allow a user to view their past payments and transactions.

**Endpoint:** `/api/v1/billing/payments`

**Method:** `GET`

**Authentication:** Required

**Query Parameters:**

*   `limit` (optional, default: 20)
*   `cursor` (optional, for pagination)

**Success Response (200 OK):**

```json
{
  "items": [
    { "id": 901, "provider": "RAZORPAY", "status": "SUCCEEDED", "amountCents": 7199, "currency": "USD", "createdAt": "2025-10-12T10:41:00Z" }
  ],
  "nextCursor": null
}
```