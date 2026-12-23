# Task Manager REST API

A RESTful Task Manager API built using **Node.js, Express.js, and SQLite** with JWT authentication, bcrypt password hashing, and input validation.

This project allows users to register, log in, and manage their personal tasks through CRUD (Create, Read, Update, Delete) operations.

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected task management endpoints
- Create, read, update, and delete tasks
- Input validation using express-validator
- User-specific task access
- SQLite database storage
- Proper HTTP status codes and error handling

## Technologies Used

- Node.js
- Express.js
- SQLite
- JSON Web Token (JWT)
- bcrypt
- express-validator
- Postman (API testing)
- Visual Studio Code

## Project Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
JWT_SECRET=your_strong_secret_key
```

Replace `your_strong_secret_key` with a secure, private secret.

**Important:** Never share or upload your `.env` file.

### 3. Start the server

```bash
npm start
```

For development mode:

```bash
npm run dev
```

The API runs at:

```text
http://localhost:3000
```

## API Endpoints

### 1. Health Check

**GET /**

Checks whether the API server is running.

- Authentication: Not required
- Request body: None
- Success status: `200 OK`

Response:

```json
{
  "message": "Task Manager API is running!"
}
```

---

## Authentication Endpoints

### 2. Register User

**POST /api/auth/register**

Registers a new user.

- Authentication: Not required
- Success status: `201 Created`

Request body:

```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "password123"
}
```

Validation:
- Username is required and cannot be empty.
- Email must be valid.
- Password must contain at least 6 characters.

Success response:

```json
{
  "message": "User registered successfully.",
  "user": {
    "id": 1,
    "username": "alice",
    "email": "alice@example.com"
  }
}
```

Error responses:
- `400 Bad Request` – Invalid input or duplicate username/email.
- `500 Internal Server Error` – Database or server error.

### 3. Login User

**POST /api/auth/login**

Authenticates a user and generates a JWT token.

- Authentication: Not required
- Success status: `200 OK`

Request body:

```json
{
  "email": "alice@example.com",
  "password": "password123"
}
```

Success response:

```json
{
  "message": "Login successful.",
  "token": "<jwt_token>",
  "user": {
    "id": 1,
    "username": "alice",
    "email": "alice@example.com"
  }
}
```

Error responses:
- `400 Bad Request` – Invalid input.
- `401 Unauthorized` – Invalid email or password.
- `500 Internal Server Error` – Server or database error.

JWT tokens expire after 24 hours.

---

## Task Endpoints (Protected)

All task endpoints require a valid JWT Bearer token.

Add the following header to every task request:

```http
Authorization: Bearer <your_jwt_token>
```

### 4. Get All Tasks

**GET /api/tasks**

Returns all tasks belonging to the logged-in user.

- Authentication: Required
- Request body: None
- Success status: `200 OK`

Success response:

```json
{
  "tasks": [
    {
      "id": 1,
      "user_id": 1,
      "title": "Complete REST API",
      "description": "Test all endpoints",
      "status": "pending",
      "created_at": "2026-12-23 05:30:00",
      "updated_at": "2026-12-23 05:30:00"
    }
  ]
}
```

Error responses:
- `401 Unauthorized` – Missing or invalid token.
- `500 Internal Server Error` – Database error.

### 5. Get Single Task

**GET /api/tasks/:id**

Returns a particular task belonging to the logged-in user.

Example: `GET /api/tasks/1`

- Authentication: Required
- Path parameter: `id` – Positive integer
- Success status: `200 OK`

Success response:

```json
{
  "task": {
    "id": 1,
    "user_id": 1,
    "title": "Complete REST API",
    "description": "Test all endpoints",
    "status": "pending"
  }
}
```

Error responses:
- `400 Bad Request` – Invalid task ID.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Task belongs to another user.
- `404 Not Found` – Task does not exist.
- `500 Internal Server Error` – Database error.

### 6. Create Task

**POST /api/tasks**

Creates a new task for the logged-in user.

- Authentication: Required
- Success status: `201 Created`

Request body:

```json
{
  "title": "Complete REST API Assignment",
  "description": "Test all CRUD operations",
  "status": "pending"
}
```

Validation:
- Title is required and cannot be empty.
- Description is optional.
- Status must be `pending`, `in_progress`, or `completed`.
- Default status is `pending`.

Success response:

```json
{
  "message": "Task created.",
  "task": {
    "id": 1,
    "user_id": 1,
    "title": "Complete REST API Assignment",
    "description": "Test all CRUD operations",
    "status": "pending"
  }
}
```

Error responses:
- `400 Bad Request` – Invalid task data.
- `401 Unauthorized` – Missing or invalid token.
- `500 Internal Server Error` – Database error.

### 7. Update Task

**PUT /api/tasks/:id**

Updates an existing task belonging to the logged-in user.

Example: `PUT /api/tasks/1`

- Authentication: Required
- Path parameter: `id` – Positive integer
- Success status: `200 OK`

Request body:

```json
{
  "title": "Complete REST API Assignment",
  "description": "CRUD testing completed",
  "status": "completed"
}
```

Validation:
- Title is required.
- Description is optional.
- Status must be `pending`, `in_progress`, or `completed`.
- If description or status is omitted, its existing value is preserved.

Success response:

```json
{
  "message": "Task updated.",
  "task": {
    "id": 1,
    "user_id": 1,
    "title": "Complete REST API Assignment",
    "description": "CRUD testing completed",
    "status": "completed"
  }
}
```

Error responses:
- `400 Bad Request` – Invalid input or task ID.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Task belongs to another user.
- `404 Not Found` – Task does not exist.
- `500 Internal Server Error` – Database error.

### 8. Delete Task

**DELETE /api/tasks/:id**

Deletes a task belonging to the logged-in user.

Example: `DELETE /api/tasks/1`

- Authentication: Required
- Path parameter: `id` – Positive integer
- Request body: None
- Success status: `200 OK`

Success response:

```json
{
  "message": "Task deleted successfully."
}
```

Error responses:
- `400 Bad Request` – Invalid task ID.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Task belongs to another user.
- `404 Not Found` – Task does not exist.
- `500 Internal Server Error` – Database error.

---

## Task Status Values

| Status | Description |
|---|---|
| `pending` | Task not started |
| `in_progress` | Task currently being worked on |
| `completed` | Task finished |

## HTTP Status Codes

| Status Code | Meaning |
|---|---|
| `200 OK` | Request successful |
| `201 Created` | Resource successfully created |
| `400 Bad Request` | Invalid input or validation error |
| `401 Unauthorized` | Authentication required or failed |
| `403 Forbidden` | Access not allowed |
| `404 Not Found` | Resource not found |
| `500 Internal Server Error` | Server or database error |

## Database Structure

The application uses SQLite with two main tables.

### Users Table

| Field | Description |
|---|---|
| id | Unique user ID |
| username | Unique username |
| email | Unique email address |
| password | Bcrypt-hashed password |
| created_at | Account creation time |

### Tasks Table

| Field | Description |
|---|---|
| id | Unique task ID |
| user_id | ID of the task owner |
| title | Task title |
| description | Task description |
| status | Current task status |
| created_at | Task creation time |
| updated_at | Last update time |

Each task is linked to its owner using a foreign key.

## Authentication and Security

- Passwords are hashed using bcrypt before database storage.
- JWT tokens are generated after successful login.
- Protected routes require valid Bearer tokens.
- Tokens expire after 24 hours.
- Users can only access, update, and delete their own tasks.
- Input validation is performed using express-validator.
- SQLite foreign key constraints are enabled.

## API Testing Using Postman

**Postman was used to test the REST API endpoints and verify their responses.**

The following tests were performed:

- User registration
- User login
- JWT token generation
- Get all tasks
- Create task
- Get single task
- Update task
- Delete task
- Accessing protected routes without a token
- Empty title validation
- Invalid task status validation
- Invalid task ID validation
- Login with incorrect credentials

The API responses and HTTP status codes were checked in Postman to verify that the endpoints work correctly.

## Error Handling

The API returns clear error messages for invalid requests, authentication failures, missing resources, and database errors.

Example validation response:

```json
{
  "errors": [
    {
      "type": "field",
      "value": "",
      "msg": "Title is required",
      "path": "title",
      "location": "body"
    }
  ]
}
```

## Future Improvements

- Add pagination for task lists.
- Add task priority and due dates.
- Add automated API testing.
- Deploy the API to a cloud platform.
- Add API documentation using Swagger.

## License

This project is developed for educational and learning purposes.