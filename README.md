# Student Management REST API

A beginner-friendly REST API for managing student records and viewing courses. This project implements:

- **Task 01:** HTTP server, routing, and basic REST endpoints
- **Task 02:** Zod schema validation and centralized error handling

Student records are stored in memory and reset whenever the server restarts.

## Technologies

- Node.js
- Express.js
- JavaScript
- Zod
- REST and JSON
- npm

## Installation

```powershell
cd student-management-api
npm install
```

## Start the server

```powershell
npm start
```

The API runs at `http://localhost:3000`. Use another port if needed:

```powershell
$env:PORT=4000
npm start
```

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | API welcome information |
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get a student by ID |
| POST | `/api/students` | Create a student |
| GET | `/api/courses` | Get available courses |

## Student validation rules

The POST body must be a JSON object. Zod validates:

- `name`: required string, trimmed, minimum 2 characters
- `email`: optional string with valid email format
- `course`: required non-empty trimmed string
- `age`: required number and integer between 1 and 120
- Unknown fields are rejected

## Sample valid POST request

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students `
  -ContentType "application/json" `
  -Body '{"name":"Meera Rao","age":20,"email":"meera@example.com","course":"Data Science"}'
```

Successful response:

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

## Sample invalid POST request

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students `
  -ContentType "application/json" `
  -Body '{"name":"","age":"twenty","email":"invalid","course":""}'
```

Validation error response:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "name",
      "message": "Name must contain at least 2 characters"
    },
    {
      "field": "email",
      "message": "Invalid email address"
    },
    {
      "field": "course",
      "message": "Course must be a non-empty string"
    },
    {
      "field": "age",
      "message": "Age must be a number"
    }
  ]
}
```

## Not found and invalid JSON examples

Not found response:

```json
{
  "success": false,
  "message": "Student not found"
}
```

Invalid JSON response:

```json
{
  "success": false,
  "message": "Invalid JSON",
  "errors": [
    {
      "field": "body",
      "message": "Request body contains invalid JSON"
    }
  ]
}
```

Internal server errors return only:

```json
{
  "success": false,
  "message": "Internal server error"
}
```

API responses never expose stack traces or internal file paths.

## HTTP status codes

| Code | Meaning |
| --- | --- |
| `200` | Successful GET request |
| `201` | Student successfully created |
| `400` | Validation failed or malformed JSON |
| `404` | Resource or endpoint not found |
| `500` | Unexpected server error |

## Testing instructions

Start the server in one terminal:

```powershell
npm start
```

Run these checks in another terminal.

### Valid POST

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{"name":"Meera Rao","age":20,"email":"meera@example.com","course":"Data Science"}'
```

### Missing name

```powershell
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{"age":20,"course":"Data Science"}' } catch { $_.Exception.Response.StatusCode.value__ }
```

### Invalid email

```powershell
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{"name":"Meera Rao","age":20,"email":"invalid","course":"Data Science"}' } catch { $_.Exception.Response.StatusCode.value__ }
```

### Invalid age

```powershell
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{"name":"Meera Rao","age":"twenty","course":"Data Science"}' } catch { $_.Exception.Response.StatusCode.value__ }
```

### Empty body

```powershell
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{}' } catch { $_.Exception.Response.StatusCode.value__ }
```

### Invalid JSON

```powershell
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/students -ContentType "application/json" -Body '{invalid' } catch { $_.Exception.Response.StatusCode.value__ }
```

### Not found and unknown endpoint

```powershell
try { Invoke-RestMethod http://localhost:3000/api/students/999 } catch { $_.Exception.Response.StatusCode.value__ }
try { Invoke-RestMethod http://localhost:3000/not-a-route } catch { $_.Exception.Response.StatusCode.value__ }
```

## Project structure

```text
student-management-api/
├── server.js
├── package.json
├── routes/
│   ├── studentRoutes.js
│   └── courseRoutes.js
├── controllers/
│   ├── studentController.js
│   └── courseController.js
├── middleware/
│   ├── errorHandler.js
│   └── validateRequest.js
├── schemas/
│   └── studentSchema.js
├── utils/
│   └── AppError.js
├── README.md
└── .gitignore
```
