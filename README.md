# Student Management REST API

A beginner-friendly REST API for managing sample student records and viewing available courses. It is built with Node.js and Express.js for UpStart Interns Task 01: HTTP Server and Routing.

> **In-memory storage:** Student records are stored in the server process, not in a database. Any students added through the API are lost when the server restarts.

## Technologies

- Node.js
- Express.js
- JavaScript
- REST and JSON
- npm

## Project structure

```text
student-management-api/
├── server.js
├── package.json
├── package-lock.json
├── routes/
│   ├── studentRoutes.js
│   └── courseRoutes.js
├── controllers/
│   ├── studentController.js
│   └── courseController.js
├── middleware/
│   └── errorHandler.js
├── README.md
└── .gitignore
```

## Installation

Install Node.js (which includes npm), open a terminal in this project folder, and install the dependencies:

```bash
npm install
```

## Run the server

```bash
npm start
```

The API listens at `http://localhost:3000` by default. To use a different port, set the `PORT` environment variable before starting the server.

## API endpoints

All responses use JSON. Successful responses have `success: true`, a `message`, and (where applicable) `data`. Errors have `success: false` and a `message`; validation errors also include an `errors` array.

### `GET /`

Returns a welcome message, project description, and endpoint links.

Example response:

```json
{
  "success": true,
  "message": "Welcome to the Student Management API",
  "project": "UpStart Interns - Task 01: HTTP Server and Routing",
  "description": "A REST API built with Node.js and Express. Student data is stored in memory and resets when the server restarts.",
  "endpoints": {
    "students": "/api/students",
    "courses": "/api/courses"
  }
}
```

### `GET /api/students`

Returns all students.

Example response:

```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Aarav Kumar",
      "age": 20,
      "email": "aarav@example.com",
      "course": "Computer Science"
    }
  ]
}
```

### `GET /api/students/:id`

Returns one student by numeric ID. For example, request `/api/students/1`.

Example response:

```json
{
  "success": true,
  "message": "Student retrieved successfully",
  "data": {
    "id": 1,
    "name": "Aarav Kumar",
    "age": 20,
    "email": "aarav@example.com",
    "course": "Computer Science"
  }
}
```

An unknown or non-numeric ID returns `404 Not Found`.

### `POST /api/students`

Adds a student. Send `Content-Type: application/json`. `name` and `course` must be non-empty strings, `age` must be an integer from 1 through 120, and `email` is optional but must be a valid email address when supplied.

Example request body:

```json
{
  "name": "Meera Rao",
  "age": 20,
  "email": "meera@example.com",
  "course": "Data Science"
}
```

Example response (`201 Created`):

```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "id": 4,
    "name": "Meera Rao",
    "age": 20,
    "email": "meera@example.com",
    "course": "Data Science"
  }
}
```

Example invalid request:

```json
{
  "name": "",
  "age": "twenty",
  "course": ""
}
```

Invalid student data returns `400 Bad Request` with an `errors` array. Malformed JSON also returns `400 Bad Request`.

### `GET /api/courses`

Returns the list of available courses.

Example response:

```json
{
  "success": true,
  "message": "Courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Computer Science",
      "description": "Programming, algorithms, and computer systems."
    }
  ]
}
```

### Unknown routes

Any unmatched URL returns `404 Not Found` in the same JSON error format.

## HTTP status codes

| Code | Meaning | Used for |
| --- | --- | --- |
| `200` | OK | Successful GET requests |
| `201` | Created | Student successfully added |
| `400` | Bad Request | Invalid student fields or malformed JSON |
| `404` | Not Found | Unknown route or student ID |
| `500` | Internal Server Error | Unexpected server-side error |

## Testing

Start the server in one terminal with `npm start`, then run these examples in another terminal. They use Windows PowerShell's `Invoke-RestMethod`; the same URLs can also be tested in Postman or another API client.

```powershell
Invoke-RestMethod http://localhost:3000/
Invoke-RestMethod http://localhost:3000/api/students
Invoke-RestMethod http://localhost:3000/api/students/1
Invoke-RestMethod http://localhost:3000/api/courses
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{"name":"Meera Rao","age":20,"email":"meera@example.com","course":"Data Science"}'
```

Check error cases and confirm the HTTP status code as well as the JSON response:

```powershell
try { Invoke-RestMethod http://localhost:3000/api/students/999 } catch { $_.Exception.Response.StatusCode.value__ }
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{"name":"","age":"twenty","course":""}' } catch { $_.Exception.Response.StatusCode.value__ }
try { Invoke-RestMethod http://localhost:3000/not-a-route } catch { $_.Exception.Response.StatusCode.value__ }
```

Expected status codes for those error cases are `404`, `400`, and `404`, respectively.

## Limitations and future improvements

- Records exist only in memory and reset on restart.
- There is no database, authentication, or authorization.
- This learning project does not include automated tests or production deployment configuration.
- Possible next steps are adding automated route tests, persistent database storage, pagination, and authentication if the project requirements grow.

## Beginner explanation (Telugu + English)

ఈ project లో Node.js runtime మీద Express.js ఉపయోగించి HTTP server తయారు చేశాం. `server.js` request వస్తే ఏ route కి పంపాలో నిర్ణయిస్తుంది. `routes/` URLలను controller functions తో కలుపుతుంది. `controllers/` data చదవడం లేదా కొత్త student జోడించడం చేస్తుంది. `express.json()` JSON request body ని JavaScript object గా చదువుతుంది. తప్పు input కి `400`, లేని student/route కి `404`, unexpected server error కి centralized middleware `500` response ఇస్తుంది.

Student data ప్రస్తుతం memory లో మాత్రమే ఉంటుంది; server restart చేస్తే కొత్తగా POST చేసిన records పోతాయి. Database ఈ project లో ఉద్దేశపూర్వకంగా చేర్చలేదు.

Frontend application ఈ API తో HTTP requests ద్వారా communicate చేయగలదు. ఉదాహరణకు browser code `fetch("http://localhost:3000/api/students")` తో students తెచ్చుకుని, POST request లో `Content-Type: application/json` మరియు `JSON.stringify(student)` పంపవచ్చు. API JSON response ఇస్తుంది; frontend దాన్ని `response.json()` తో చదివి UI లో చూపిస్తుంది. వేరే origin లో ఉన్న frontend ను కలపాలంటే భవిష్యత్తులో CORS configuration కూడా జోడించాలి.
