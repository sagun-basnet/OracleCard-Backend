# Oracle Card Backend

This is the backend for the Oracle Card application. It is built with Node.js, Express.js, and Prisma.

## Getting Started

### Installation

1.  Clone the repository.
2.  Navigate to the `backend` directory.
3.  Install dependencies:
    ```bash
    npm install
    ```

### Environment Variables

Create a `.env` file in the `backend` directory based on `.env.example` and fill in the required values.

### Database Management

To reset your database, delete all data, and re-seed it with initial data, use the following commands:

1.  **Reset Database (Deletes all data!):**
    ```bash
    npx prisma migrate reset --force
    ```
    *   **Note:** This command will irreversibly delete all data in your database. Use with caution, especially outside of development environments.

2.  **Run Migrations (if needed):**
    ```bash
    npx prisma migrate dev
    ```

3.  **Seed Database (Populates with initial data):**
    ```bash
    npx prisma db seed
    ```

### Running the Application

```bash
npm start
```

The server will run on `http://localhost:3000` (or the port specified in your `.env` file).

## API Documentation

API endpoints are documented in the `apis` directory.

## Seeded Users

When you seed the database, the following users are created:

- **Admin User**
  - **Email:** `admin@example.com`
  - **Password:** `password123`

- **Free User**
  - **Email:** `freeuser@example.com`
  - **Password:** `password123`

- **Premium User**
  - **Email:** `premiumuser@example.com`
  - **Password:** `password123`

- **User With History**
  - **Email:** `historyuser@example.com`
  - **Password:** `password123`
