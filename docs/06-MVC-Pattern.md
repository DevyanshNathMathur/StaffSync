# StaffSync - MVC Architecture

## Introduction

StaffSync follows an MVC-inspired architecture in which data models, application logic and presentation components are maintained separately.

## Model

The model layer defines the database structure and supports data validation and database operations.

Models:

- User.js
- Employee.js
- Attendance.js
- Leave.js
- Announcement.js
- Training.js
- Document.js

Location: Server/models

## View

The view layer consists of React components that display information and accept user input.

Major view components:

- Landing Page
- Login
- Registration
- HR Dashboard
- Employee Dashboard
- Manager Dashboard

Location: Client/src

## Controller

The controller layer processes requests, applies business rules and interacts with database models.

Controllers:

- authController.js
- employeeController.js
- attendanceController.js
- leaveController.js
- announcementController.js
- trainingController.js
- dashboardController.js
- notificationController.js
- documentController.js

Location: Server/controllers

## MVC Communication

```mermaid
flowchart LR
    U[User] --> V[React View]
    V --> R[Express Routes]
    R --> A[Authentication and Authorization]
    A --> C[Controller]
    C --> M[Mongoose Model]
    M <--> D[(MongoDB)]
    M --> C
    C -->|JSON Response| V
```

## Advantages

- Separation of responsibilities.
- Improved code organization.
- Reusable frontend components.
- Simplified maintenance.
- Independent database models.
- Centralized business logic.
- Easier future expansion.

The React frontend is separated from the Express backend and communicates through REST APIs.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
