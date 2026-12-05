# GiftHandler Backend

The REST API server for **GiftHandler**, built with **Node.js**, **Express**, and **MongoDB**. It handles user registration, authentication, and event creation/retrieval for the GiftHandler Android application.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express (`^5.2.1`)
- **Database:** MongoDB (`^7.3.0` native driver)
- **Utilities:** `dotenv`, `cors`

---

## Project Structure

```text
GiftHandler-backend/
├── server.js          # Express app, MongoDB connection, and API routes
├── package.json       # Dependencies and start script
├── .env.example       # Sample environment variables
└── .gitignore
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** instance (e.g., MongoDB Atlas or local MongoDB)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root of `GiftHandler-backend` based on `.env.example`:
   ```env
   MONGO_URI=your_mongodb_connection_string_here
   PORT=3000
   ```

3. Start the server:
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3000` (or the port specified in `PORT`).

---

## API Endpoints

All endpoints return JSON responses.

| Method | Endpoint | Description | Request Body / Query |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Health check | — |
| `POST` | `/register` | Register a new user | `{ "username", "password", "name", "phone" }` |
| `POST` | `/login` | Authenticate a user | `{ "username", "password" }` |
| `POST` | `/create-event` | Create an event for a user | `{ "username", "name", "note" }` |
| `GET` | `/events` | Get all events for a user | Query: `?username=<username>` |
| `GET` | `/event/:id` | Get details for a single event | Path param: `id` (MongoDB ObjectId) |

---

## Database Schema (`GiftHandler` DB)

- **`UserAccounts` collection:** Stores `username`, `password`, `name`, `phone`, and an `events` array of event `ObjectId`s.
- **`Events` collection:** Stores `owner` (username), `name`, and `note`.
