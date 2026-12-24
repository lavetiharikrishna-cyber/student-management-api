# Student Management REST API

A Node.js and Express REST API with JWT authentication. Users can register and manage only the student records created under their account. SQLite persistence and schema changes are managed through Knex migrations.

## Completed internship tasks

- **Task 01 - HTTP Server and Routing:** Express server, public welcome route, student routes, and course route.
- **Task 02 - Validation and Error Handling:** Zod request validation, JSON parse errors, centralized JSON error responses, and safe 404/500 handling.
- **Task 03 - Database Layer with Migrations:** Persistent SQLite storage, Knex migrations and rollback, and repeatable student seeds.
- **Task 04 - Authenticated API with Tests:** bcrypt password hashing, JWT authentication, user-owned student records, and Jest/Supertest tests.

## Technology stack

Node.js 20.17 or newer, Express.js 4, SQLite, Knex.js, better-sqlite3, Zod 4, bcrypt, JSON Web Token, Jest, Supertest, and dotenv.

## Project structure

```text
student-management-api/
├── controllers/
│   ├── authController.js
│   ├── courseController.js
│   └── studentController.js
├── database/
│   └── connection.js
├── middleware/
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   └── validateRequest.js
├── migrations/
│   ├── 20261224000000_create_students_table.js
│   ├── 20261224210000_create_users_table.js
│   └── 20261224210100_add_user_id_to_students.js
├── routes/
│   ├── authRoutes.js
│   ├── courseRoutes.js
│   └── studentRoutes.js
├── schemas/
│   ├── authSchema.js
│   └── studentSchema.js
├── seeds/
│   └── students_seed.js
├── tests/
│   ├── auth.test.js
│   ├── authorization.test.js
│   ├── globalSetup.js
│   ├── globalTeardown.js
│   ├── helpers.js
│   ├── setup.js
│   ├── students.test.js
│   └── testEnv.js
├── utils/
│   ├── AppError.js
│   └── tokenUtils.js
├── .env.example
├── jest.config.js
├── knexfile.js
├── server.js
├── package.json
└── README.md
```

Database files, `.env`, and test database files are ignored by Git. Migrations, seeds, and `.env.example` are committed.

## Installation and environment

From a clean clone, in PowerShell:

```powershell
git clone https://github.com/lavetiharikrishna-cyber/student-management-api.git
cd student-management-api
npm install
Copy-Item .env.example .env
```

Edit `.env` and replace the example `JWT_SECRET` with a private random value of at least 32 bytes. Generate one with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Do not commit `.env` or share its secret. `JWT_EXPIRES_IN` defaults to `1h`; change it in `.env` if needed. The server refuses to start when the secret is missing or shorter than 32 bytes.

## Database setup

Apply migrations:

```powershell
npm run migrate
```

Roll back the most recently applied migration batch:

```powershell
npm run migrate:rollback
```

The users migration creates an auto-increment ID, required name, unique required email, required password hash, and timestamps. A later migration adds a foreign key from `students.user_id` to `users.id`. The ownership column remains nullable only to preserve records created by the pre-authentication Task 03 version; those legacy unowned records are never returned by protected routes.

### Start the server and register

```powershell
npm start
```

The server listens at `http://localhost:3000`. To create the first user, call the registration endpoint below. If you want the five sample students, stop the server with Ctrl+C and run the seed command after registering; then start the server again.

### Seed sample students

```powershell
npm run seed
```

The seed assigns its five sample records to the first registered user, avoids duplicate email entries, and can be run repeatedly. It requires the migrations and at least one registered user to exist.

## Authentication API

All responses are JSON. User responses include only `id`, `name`, `email`, and timestamps; password hashes are never returned.

### Register

`POST /api/auth/register` is public. Provide a name, valid email, and password with at least 8 characters and no more than 72 UTF-8 bytes.

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/auth/register `
  -ContentType "application/json" `
  -Body '{"name":"Asha Rao","email":"asha@example.com","password":"correct-horse-battery"}'
```

Example response (`201 Created`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Asha Rao",
    "email": "asha@example.com",
    "created_at": "2026-12-24 15:20:00",
    "updated_at": "2026-12-24 15:20:00"
  }
}
```

Duplicate email returns `409 Conflict`; invalid input returns `400 Bad Request`.

### Login

`POST /api/auth/login` is public:

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/auth/login `
  -ContentType "application/json" `
  -Body '{"email":"asha@example.com","password":"correct-horse-battery"}'
$token = $login.data.token
```

Successful login returns `200 OK` with a signed, expiring JWT and sanitized user data. Wrong passwords and unknown email addresses both return the same `401` response:

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Send the JWT

Send the login token as a Bearer token on protected requests:

```powershell
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri http://localhost:3000/api/students -Headers $headers
```

Missing, invalid, and expired tokens return `401 Unauthorized`. Tokens use `HS256`; the server obtains the signing secret only from `JWT_SECRET`.

## API endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/` | Public | Welcome information |
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/courses` | Public | List courses |
| GET | `/api/students` | Authenticated | List the current user's students |
| GET | `/api/students/:id` | Authenticated | Fetch an owned student |
| POST | `/api/students` | Authenticated | Create a student for the current user |
| PUT | `/api/students/:id` | Authenticated | Update an owned student |
| DELETE | `/api/students/:id` | Authenticated | Delete an owned student |

Student create/update require `name`, `email`, `course`, and integer `age` between 1 and 120. Unknown fields, including `user_id`, are rejected. The server sets ownership from the verified JWT, never from a request body or query string. Every read, update, and delete is filtered by both student ID and authenticated user ID. Another user's record is reported as `404 Not Found`, preventing ownership disclosure.

Other common status codes: `200` for successful reads/updates/deletes, `201` for registration and student creation, `400` for malformed JSON or validation errors, `401` for authentication failures, and `409` for duplicate emails. Unexpected failures return a generic `500` message; stack traces and database details are logged server-side only.

## Automated tests

Run all tests:

```powershell
npm test
```

Jest sets `NODE_ENV=test`; the Knex configuration then uses `database/students.test.sqlite`, never the development database. Test setup automatically applies migrations, clears users/students between tests, rolls migrations back, closes the connection, and removes the test database. The test-only JWT secret is set in `tests/testEnv.js`; tests do not need a real `.env`.

The Jest/Supertest suite covers registration, duplicate/invalid registration, login and generic credential errors, missing/invalid/expired/valid tokens, password hashing and response sanitization, student validation and malformed JSON, user ownership, cross-user access/update/delete prevention, and the public welcome/courses routes.

## Security features

- bcrypt password hashing; plaintext passwords are never stored.
- JWTs signed with an environment-only secret and a configurable expiration.
- Strict Zod schemas for authentication and student payloads.
- Ownership derived only from a verified token and enforced in database queries.
- Knex query builder for all application database operations.
- Generic authentication and unexpected-error responses; no stack traces or internal SQL details are returned.
- `.env` and SQLite database files are excluded from Git.

## Limitations and future improvements

- Student updates currently use full replacement via `PUT`; partial updates are not implemented.
- There is no password reset, refresh-token/logout flow, rate limiting, or account deletion endpoint.
- Legacy Task 03 student rows with no known owner are preserved but hidden from authenticated users. The sample seed can associate its known demo rows with the first registered user.
- Courses remain a static list, and SQLite is intended for this learning project rather than high-concurrency production deployments.
