# StaffSync - Backend Development

## Overview

The backend is implemented using Node.js and Express. It provides REST API endpoints for authentication and organizational operations.

## Backend Structure

```text
Server/
    config/
        db.js
    controllers/
    middleware/
        auth.js
    models/
    routes/
    utils/
    index.js
    package.json
    package-lock.json
    .env.example
```

The actual .env file is maintained locally and excluded from version control.

## Main Components

### Configuration

Establishes a connection to the local MongoDB database.

### Routes

Define API endpoints and connect them to the appropriate middleware and controllers.

### Middleware

Validates authentication tokens and checks role permissions.

### Controllers

Implement application operations and business rules.

### Models

Define database schemas and relationships.

### Utilities

Provide common validation, error handling and demonstration account management.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Server and database status |
| POST | /api/auth/register | Employee registration |
| POST | /api/auth/login | User authentication |
| GET | /api/auth/me | Current account information |
| GET | /api/employees | Authorized employee records |
| POST | /api/employees | Create employee |
| PUT | /api/employees/:id | Update employee |
| DELETE | /api/employees/:id | Deactivate employee |
| GET | /api/employees/profile | Own employee profile |
| PUT | /api/employees/profile | Update own profile |
| GET | /api/attendance | Authorized attendance records |
| POST | /api/attendance/check-in | Start working session |
| POST | /api/attendance/check-out | Complete working session |
| GET | /api/leaves | Authorized leave records |
| POST | /api/leaves | Submit leave application |
| PATCH | /api/leaves/:id/review | Review leave |
| PATCH | /api/leaves/:id/cancel | Cancel pending leave |
| GET | /api/announcements | Available announcements |
| POST | /api/announcements | Create announcement |
| PUT | /api/announcements/:id | Update announcement |
| DELETE | /api/announcements/:id | Remove announcement |
| GET | /api/training | Authorized training programs |
| POST | /api/training | Create training program |
| PUT | /api/training/:id | Update training program |
| DELETE | /api/training/:id | Remove training program |
| GET | /api/documents | Authorized document records |
| POST | /api/documents | Submit document |
| GET | /api/documents/:id | View document |
| PATCH | /api/documents/:id/review | Review document |
| DELETE | /api/documents/:id | Remove own document |
| GET | /api/notifications | Relevant notifications |
| GET | /api/dashboard | Role-specific statistics |

Protected operations require authentication and appropriate authorization.

## Backend Security

- bcryptjs password hashing.
- JWT validation.
- Account status validation.
- Role authorization.
- Employee and team access restrictions.
- Input validation.
- Request body size restrictions.
- Restricted origin configuration.
- Authentication request rate limiting.

## Error Handling

API responses provide operation status and relevant error messages.

Common HTTP status codes include 200, 201, 400, 401, 403, 404, 409 and 500.

## Current Limitations

Server-side token revocation and comprehensive production security auditing are not implemented.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
