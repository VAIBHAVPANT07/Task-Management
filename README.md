# Task Manager API

A RESTful Task Management API built with **Node.js / Express.js**, using **PostgreSQL** (via Sequelize) to store user data and **MongoDB** (via Mongoose) to store task data. Authentication is handled with **JWT**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Setup & Running Locally](#setup--running-locally)
  - [Option A: Docker (Recommended)](#option-a-docker-recommended)
  - [Option B: Manual Setup](#option-b-manual-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
  - [Auth Endpoints](#auth-endpoints)
  - [Task Endpoints](#task-endpoints)
- [Error Handling](#error-handling)
- [Design Decisions](#design-decisions)

---

## Tech Stack

| Layer       | Technology                       |
|-------------|----------------------------------|
| Runtime     | Node.js 20                       |
| Framework   | Express.js 4                     |
| User DB     | PostgreSQL 16 + Sequelize ORM    |
| Task DB     | MongoDB 7 + Mongoose ODM         |
| Auth        | JWT (jsonwebtoken) + bcryptjs    |
| Validation  | Joi                              |
| Config      | dotenv                           |
| Docker      | docker-compose                   |

---

## Folder Structure

```
task-manager-api/
├── src/
│   ├── config/
│   │   ├── mongo.js          # MongoDB connection
│   │   └── postgres.js       # PostgreSQL / Sequelize connection & sync
│   ├── controllers/
│   │   ├── authController.js # register, login, getProfile
│   │   └── taskController.js # CRUD task operations
│   ├── middleware/
│   │   ├── auth.js           # JWT verification middleware
│   │   └── errorHandler.js   # Global error handling middleware
│   ├── models/
│   │   ├── User.js           # Sequelize User model (PostgreSQL)
│   │   └── Task.js           # Mongoose Task model (MongoDB)
│   ├── routes/
│   │   ├── auth.js           # /api/auth routes
│   │   └── tasks.js          # /api/tasks routes
│   ├── validators/
│   │   └── index.js          # Joi validation schemas + middleware
│   └── index.js              # App entry point
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

---

## Setup & Running Locally

### Option A: Docker (Recommended)

**Prerequisites:** Docker & Docker Compose installed.

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd task-manager-api

# 2. Create your .env file
cp .env.example .env
# Edit .env — for Docker, the DB hostnames are already set by docker-compose

# 3. Start all services (API + PostgreSQL + MongoDB)
docker-compose up --build

# API will be available at http://localhost:3000
```

### Option B: Manual Setup

**Prerequisites:** Node.js 18+, PostgreSQL 14+, MongoDB 6+

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd task-manager-api

# 2. Install dependencies
npm install

# 3. Create your .env file
cp .env.example .env
# Fill in your local DB credentials

# 4. Create the PostgreSQL database
psql -U postgres -c "CREATE DATABASE taskmanager;"
# Sequelize will auto-create the `users` table on first start (alter: true)

# 5. Start the server
npm run dev   # development (with nodemon)
# or
npm start     # production
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable        | Description                          | Default                              |
|-----------------|--------------------------------------|--------------------------------------|
| `PORT`          | HTTP port                            | `3000`                               |
| `JWT_SECRET`    | Secret key for signing JWTs          | *(required)*                         |
| `JWT_EXPIRES_IN`| JWT expiry duration                  | `7d`                                 |
| `PG_HOST`       | PostgreSQL host                      | `localhost`                          |
| `PG_PORT`       | PostgreSQL port                      | `5432`                               |
| `PG_DATABASE`   | PostgreSQL database name             | `taskmanager`                        |
| `PG_USER`       | PostgreSQL user                      | `postgres`                           |
| `PG_PASSWORD`   | PostgreSQL password                  | *(required)*                         |
| `MONGO_URI`     | MongoDB connection string            | `mongodb://localhost:27017/taskmanager` |

---

## API Documentation

**Base URL:** `http://localhost:3000/api`

All responses follow this structure:

```json
{
  "status": "success" | "error",
  "message": "...",
  "data": { ... }
}
```

### Auth Endpoints

---

#### `POST /api/auth/register`

Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

**Success Response `201`:**
```json
{
  "status": "success",
  "message": "User registered successfully.",
  "data": {
    "token": "eyJhbGci...",
    "user": {
      "id": "uuid-here",
      "email": "user@example.com"
    }
  }
}
```

**Error Responses:**
- `400` — Validation error (invalid email, password too short)
- `400` — Email already in use

---

#### `POST /api/auth/login`

Login and receive a JWT.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

**Success Response `200`:**
```json
{
  "status": "success",
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGci...",
    "user": {
      "id": "uuid-here",
      "email": "user@example.com"
    }
  }
}
```

**Error Responses:**
- `401` — Invalid email or password

---

#### `GET /api/auth/profile`

Get the authenticated user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response `200`:**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com"
    }
  }
}
```

**Error Responses:**
- `401` — Missing or invalid token

---

### Task Endpoints

All task endpoints require:
```
Authorization: Bearer <token>
```

---

#### `POST /api/tasks`

Create a new task.

**Request Body:**
```json
{
  "title": "Finish assignment",
  "description": "Complete the backend internship task",
  "dueDate": "2025-07-01",
  "status": "pending"
}
```

**Success Response `201`:**
```json
{
  "status": "success",
  "message": "Task created.",
  "data": {
    "task": {
      "_id": "mongo-object-id",
      "userId": "user-uuid",
      "title": "Finish assignment",
      "description": "Complete the backend internship task",
      "dueDate": "2025-07-01T00:00:00.000Z",
      "status": "pending",
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

**Error Responses:**
- `400` — Validation errors (missing title, invalid date, etc.)

---

#### `GET /api/tasks`

Get all tasks for the authenticated user. Supports optional filtering and pagination.

**Query Parameters:**
| Param    | Type   | Description                        |
|----------|--------|------------------------------------|
| `status` | string | Filter by `pending` or `completed` |
| `page`   | number | Page number (default: 1)           |
| `limit`  | number | Items per page (default: 20)       |

**Success Response `200`:**
```json
{
  "status": "success",
  "data": {
    "tasks": [ { ... }, { ... } ],
    "pagination": {
      "total": 10,
      "page": 1,
      "limit": 20,
      "totalPages": 1
    }
  }
}
```

---

#### `GET /api/tasks/:id`

Get a single task by ID.

**Success Response `200`:**
```json
{
  "status": "success",
  "data": {
    "task": { ... }
  }
}
```

**Error Responses:**
- `404` — Task not found
- `403` — Task belongs to another user

---

#### `PATCH /api/tasks/:id`

Update a task (partial updates allowed).

**Request Body** (all fields optional, at least one required):
```json
{
  "title": "Updated title",
  "status": "completed"
}
```

**Success Response `200`:**
```json
{
  "status": "success",
  "message": "Task updated.",
  "data": {
    "task": { ... }
  }
}
```

**Error Responses:**
- `400` — No update fields provided
- `403` — Task belongs to another user
- `404` — Task not found

---

#### `DELETE /api/tasks/:id`

Delete a task.

**Success Response `200`:**
```json
{
  "status": "success",
  "message": "Task deleted."
}
```

**Error Responses:**
- `403` — Task belongs to another user
- `404` — Task not found

---

## Error Handling

All errors follow this structure:
```json
{
  "status": "error",
  "message": "Human-readable message"
}
```

Validation errors return an array:
```json
{
  "status": "error",
  "errors": ["Email is required.", "Password must be at least 6 characters."]
}
```

| Status Code | Meaning                        |
|-------------|-------------------------------|
| 400         | Bad Request / Validation Error |
| 401         | Unauthorized (missing/bad JWT)|
| 403         | Forbidden (wrong user's task) |
| 404         | Resource Not Found             |
| 500         | Internal Server Error          |

---

## Design Decisions

### Dual Database Strategy
- **PostgreSQL** stores user accounts because user data is relational, benefits from strict schema enforcement, and requires ACID transactions (e.g., unique email constraint).
- **MongoDB** stores tasks because tasks are document-centric, may have evolving schemas, and high-volume read/write patterns benefit from MongoDB's flexible indexing.

### User Isolation on Tasks
Tasks store a `userId` (the PostgreSQL user UUID). Every task endpoint verifies that `task.userId === req.user.id`, returning `403 Forbidden` if not. This prevents any cross-user data leaks.

### JWT Stateless Auth
JWTs are verified on every protected request without hitting the database, except for a single user existence check to catch deleted accounts. This keeps auth fast.

### Joi Validation Layer
All incoming request bodies are validated by Joi schemas *before* reaching controllers, so controllers can trust the data shape. Errors are collected and returned as an array in a single pass (`abortEarly: false`).

### Partial Updates (PATCH)
Task updates use `PATCH` (not `PUT`), allowing clients to send only the fields they want to change. The controller iterates over allowed fields and applies only those present in `req.body`.

### Global Error Middleware
A single Express error-handling middleware at the bottom of `index.js` catches all errors forwarded via `next(err)`, including Mongoose validation errors, Sequelize constraint violations, and JWT errors, providing consistent error responses.
