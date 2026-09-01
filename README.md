# 🔮 Oracle Card Application — Mobile Backend API Service

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.15-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-2.9-0C2340?style=for-the-badge&logo=razorpay&logoColor=white)](https://razorpay.com/)
[![Firebase](https://img.shields.io/badge/Firebase_FCM-13.5-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

A production-grade, highly scalable RESTful API backend engineered for the **Oracle Card Mobile Application** (iOS & Android). Built with Node.js, Express, TypeScript, MySQL, and Prisma ORM, this system powers spiritual guidance content, daily oracle card draws, guided audio meditations, ephemeral/permanent journaling, live Zoom group sessions, push notifications via Firebase Admin SDK, and automated subscription monetization via Razorpay.

---

## 🚀 Overview & Key Engineering Highlights

This backend is designed following clean architecture principles (Controller-Service-Repository pattern) to decouple route handlers, business logic, data persistence, and external integrations.

- **Role & Tier Enforcement**: Enforces functional boundaries between `FREE` and `PREMIUM` subscription tiers, as well as `ADMIN` and `USER` administrative roles.
- **Rate-Limited Card Draw Engine**: Restricts Free-tier users to 1 Oracle card pull per 24 hours while allowing unlimited draws for Premium subscribers.
- **Ephemeral Storage Lifecycle**: Automates 24-hour auto-expiring journal entries for Free users while maintaining permanent, editable journal archives for Premium subscribers.
- **Media Asset Streaming & Access Control**: Delivers audio streams for daily guidance and guided meditations with secure, time-limited download links for Premium users.
- **Subscription Lifecycle & Webhooks**: Integrated Razorpay order initialization, signature validation, and subscription lifecycle management.
- **Multi-Platform Push & In-App Messaging**: Targeted FCM push notifications (`IOS`, `ANDROID`, `WEB`) and audience-scoped broadcasts (`ALL`, `FREE`, `PREMIUM`).

---

## ⚙️ Tech Stack & Key Libraries

- **Language & Runtime**: TypeScript 5.9, Node.js v18+
- **Framework**: Express.js 4.19
- **Database & ORM**: MySQL 8.0 with Prisma ORM 6.15
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` password hashing
- **Validation**: Zod 4.14 request schema validation middleware
- **Payment Processing**: Razorpay Node SDK
- **Push Notifications**: Firebase Admin SDK (`firebase-admin`)
- **File Uploads & Storage**: Multer static media handler
- **Email Service**: Nodemailer
- **Developer Tooling**: `nodemon`, `ts-node`, Prisma Studio

---

## 🏛️ System Architecture & Folder Structure

```
OracleCard-Backend/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Request handlers & response formatting
│   │   ├── services/         # Business logic & Prisma ORM database queries
│   │   ├── routes/           # Modular Express router definitions
│   │   ├── middlewares/      # Auth (JWT & Role), Zod validation, uploads & error handling
│   │   ├── validations/       # Zod schemas for input validation
│   │   ├── utils/            # Logger, standard response helpers, custom errors
│   │   └── index.ts          # Server bootstrapper & global middleware stack
│   ├── prisma/
│   │   ├── schema.prisma     # Relational database schema & indexes
│   │   └── seed.ts           # Automated test data & user seeder
│   ├── apis/                 # Markdown documentation per API module
│   ├── uploads/              # Static media uploads directory
│   ├── flow.md               # End-to-end Mobile App integration guide
│   ├── .env.example          # Environment variable template
│   └── package.json          # Node dependencies and scripts
└── README.md                 # Primary GitHub Portfolio Documentation
```

---

## 💎 Core Functional Modules

### 1. 🔐 Authentication & Identity Management
- **Token Authorization**: Bearer JWT authentication header verification.
- **Password Reset**: OTP generation and verification flow (`/auth/request-reset`, `/auth/reset-password`).
- **Profile Configuration**: Custom profiles storing user timezones, bio metadata, and push notification toggles.

### 2. 🃏 Daily Oracle Card Draws
- **Deck & Card Engine**: Relational model storing decks, cards, messages, and linked image media assets.
- **Tier Rules**: Enforces 1 card pull per day for Free users, returns HTTP `429 Too Many Requests` on exceeding limit, and unlocks unlimited draws for Premium users.

### 3. ☀️ Daily Guidance & Audio Streams
- **Daily Messages**: Scheduled daily spiritual messages featuring rich text and optional audio stream URLs.
- **Receipt System**: Tracks delivery and user read timestamps (`openedAt`).

### 4. 📓 Ephemeral vs. Permanent Journaling
- **Daily Prompts**: System-wide prompts provided for user daily reflection.
- **Tier-based Retention**:
  - **Free Tier**: Entries saved with `EPHEMERAL` status (automatically purged after 24 hours).
  - **Premium Tier**: Saved with `ACTIVE` status (permanent retention with full edit/delete privileges).

### 5. 🧘 Guided Meditations Library
- **Categorized Streaming**: Multi-track audio sessions with duration and description fields.
- **Access Control**: Free preview tracks vs locked Premium-only tracks.
- **Download Authorization**: Secure temporary audio file download URLs generated for Premium tier users (`POST /meditations/:id/download`).

### 6. 👥 Live Zoom Group Sessions
- **Session Scheduling**: Live events scheduled with start/end timestamps and Zoom meeting links.
- **RSVP & Join Validation**: Tier-based RSVP validation and dynamic join link activation prior to session start times.

### 7. 📢 Push Notifications & In-App Broadcasts
- **FCM Device Registration**: Multi-platform token sync (`IOS`, `ANDROID`, `WEB`).
- **Audience Targeting**: Broadcast announcements filterable by target audience (`ALL`, `FREE`, `PREMIUM`).
- **Inbox Notifications**: Individual inbox notifications with read receipt tracking (`openedAt`).

### 8. 💳 Razorpay Monetization & Subscriptions
- **Plans**: Flexible plan configuration (Monthly/Yearly) with cents-based precision.
- **Razorpay Checkout**: Server-side Razorpay order generation (`POST /billing/checkout`).
- **Payment Verification**: Cryptographic HMAC signature validation (`POST /billing/confirm`).
- **Subscription Lifecycle**: Automatic subscription state handling (`ACTIVE`, `CANCELED`, `EXPIRED`, `IN_TRIAL`, `PAST_DUE`).

### 9. 🛡️ Comprehensive Admin Portal
- Full suite of administrative endpoints under `/api/v1/admin` to manage cards, decks, guidance, meditations, group sessions, broadcasts, users, media uploads, and app analytics.

---

## 🗄️ Database Models Overview

Designed using MySQL and Prisma ORM:

| Model | Purpose |
| :--- | :--- |
| `User` / `Profile` | User accounts, authentication credentials, roles (`USER`/`ADMIN`), and profile settings. |
| `SubscriptionPlan` / `Subscription` | Subscription plans, billing intervals, prices, and user subscription states. |
| `Payment` | Razorpay order IDs, payment IDs, signatures, transaction amounts, and statuses. |
| `Deck` / `Card` / `OraclePull` | Decks, oracle card content, image relations, and user draw logs. |
| `DailyGuidance` / `DailyGuidanceReceipt` | Daily messages, audio media links, and user receipt logs. |
| `JournalPrompt` / `JournalEntry` | System writing prompts and user entries tagged as `ACTIVE` or `EPHEMERAL`. |
| `Meditation` / `UserMeditationActivity` | Guided meditation audio tracks and user completion records. |
| `GroupSession` / `GroupSessionAttendance` | Live Zoom events, start times, and user RSVPs. |
| `Broadcast` / `BroadcastReceipt` | Public broadcast announcements, target audiences, and read receipts. |
| `DeviceToken` / `Notification` | FCM push tokens per device and individual notification inbox items. |
| `Media` | Centralized media store for audio tracks, video streams, images, and documents. |

---

## 🔌 API Endpoint Summary

All API routes are prefixed under `/api/v1`. Detailed endpoint specifications are available in the [`backend/apis/`](file:///d:/projects/OracleCard-main/OracleCard-main/backend/apis) documentation directory.

| Group | Route Base | Description |
| :--- | :--- | :--- |
| **Auth** | `/api/v1/auth` | User signup, login, OTP request, password reset |
| **Profile** | `/api/v1/profile` | Retrieve and update profile info & settings |
| **Device** | `/api/v1/device` | Register FCM push notification tokens |
| **Oracle** | `/api/v1/oracle` | Daily card pull & draw history |
| **Guidance** | `/api/v1/guidance` | Daily guidance message & audio streams |
| **Journal** | `/api/v1/journal` | Fetch daily prompt, create & manage journal entries |
| **Meditations** | `/api/v1/meditations` | Audio meditations library, playback, download links |
| **Sessions** | `/api/v1/sessions` | Live Zoom group sessions, RSVP & join links |
| **Broadcasts** | `/api/v1/broadcasts` | Announcements & media broadcasts |
| **Billing** | `/api/v1/billing` | Plans list, Razorpay checkout & payment confirmation |
| **Notifications**| `/api/v1/notifications` | Personal inbox notifications & read receipts |
| **Admin** | `/api/v1/admin` | Admin content management & analytics |

---

## 🛠️ Local Setup & Installation

### Prerequisites
- **Node.js** v18+
- **MySQL** Database Server (v8.0+)

### 1. Clone & Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend/` directory:

```env
# Server Setup
PORT=3000
BASE_URL=http://localhost:3000

# Database
DATABASE_URL="mysql://root:password@localhost:3306/oraclecardteam"

# Auth Security
JWT_SECRET="super-secret-jwt-key"

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID="rzp_test_your_key_id"
RAZORPAY_KEY_SECRET="your_key_secret"

# Firebase Cloud Messaging
FIREBASE_SERVICE_ACCOUNT_KEY="your-firebase-service-account-key-json"
```

### 3. Run Database Migrations & Seed Data
```bash
# Run Prisma Migrations
npx prisma migrate dev --name init

# Seed Database with Test Accounts & Content
npm run seed
```

### 4. Start Server
```bash
# Development mode with hot reload
npm run dev

# Production mode
npm start
```
The server starts at `http://localhost:3000/api/v1` with a health check at `http://localhost:3000/health`.

---

## 🧪 Seeded Accounts for Testing

Running `npm run seed` creates four pre-configured accounts:

| Email | Password | Role / Access |
| :--- | :--- | :--- |
| `admin@example.com` | `password123` | **ADMIN** (Full Admin Access) |
| `freeuser@example.com` | `password123` | **FREE User** (1 pull/day limit, ephemeral notes) |
| `premiumuser@example.com` | `password123` | **PREMIUM User** (Unlimited pulls, permanent entries) |
| `historyuser@example.com` | `password123` | **PREMIUM User** (Pre-populated pull history) |

---

## 👨‍💻 Developer & Portfolio

Developed as a showcase for full-stack & backend engineering capabilities, demonstrating Node.js, Express, TypeScript, relational schema modeling with Prisma/MySQL, payment gateway integration, and real-time mobile API service architecture.
