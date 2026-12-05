# StaffSync - Technical Architecture

## Introduction

StaffSync is a human resource management application developed using the MERN stack. It provides separate workspaces for HR personnel, employees and managers to simplify organizational operations.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js |
| Web Framework | Express.js |
| Database | MongoDB |
| Database Interface | Mongoose |
| Styling | CSS and Bootstrap |
| Authentication | JSON Web Token |
| Password Hashing | bcryptjs |
| Build Tool | Vite |
| Development Environment | Visual Studio Code |

## System Architecture

```mermaid
flowchart TD
    HR[HR Personnel] --> UI[React Frontend]
    EMP[Employee] --> UI
    MGR[Manager] --> UI
    UI <-->|REST API and JSON| API[Express Server]
    API --> AUTH[Authentication Middleware]
    AUTH --> ROLE[Role Authorization]
    ROLE --> CTRL[Application Controllers]
    CTRL --> MODEL[Mongoose Models]
    MODEL <--> DB[(MongoDB Database)]
```

## Architectural Layers

### Presentation Layer
React components provide the public website, authentication pages and role-specific dashboards.

### Application Layer
Express routes and controllers process requests, validate inputs and enforce business rules.

### Security Layer
Authentication middleware validates JWT tokens and checks user roles before granting access to protected resources.

### Data Access Layer
Mongoose provides schema validation and database interaction.

### Database Layer
MongoDB maintains application records in separate collections.

## Communication

| Service | Local Address |
|---|---|
| Frontend | http://127.0.0.1:5173 |
| Backend | http://127.0.0.1:8000 |
| MongoDB | 127.0.0.1:27017 |

The frontend communicates with the backend through asynchronous HTTP requests using the Fetch API.

## Deployment Scope

StaffSync is configured as a local academic prototype. External cloud services are not required for normal application operation.

## Security Considerations

- Password hashing.
- JWT authentication and session expiry.
- Server-side role authorization.
- Input validation.
- Localhost network configuration.
- Private environment configuration.
- Restricted document access.

Complete functional and security verification remains pending.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
