# StaffSync - Frontend Development

## Overview

The frontend is developed using React.js with reusable components and role-specific dashboards.

Bootstrap and custom CSS provide the application styling.

## Frontend Structure

```text
Client/
    src/
        api/
        auth/
        components/
        employee/
        hr/
        manager/
        pages/
        App.jsx
        App.css
        index.css
        polish.css
        main.jsx
    index.html
    vite.config.js
    package.json
```

## Authentication Components

- Login.jsx
- Register.jsx
- AuthContext.jsx

The authentication context maintains the current user and session state.

## Employee Components

- Attendance.jsx
- LeaveApply.jsx
- LeaveList.jsx
- Announcements.jsx
- Profile.jsx
- Training.jsx
- Documents.jsx

## HR Components

- EmployeeCRUD.jsx
- AttendanceSummary.jsx
- LeaveApplications.jsx
- AnnouncementsManager.jsx
- DocumentManagement.jsx

## Manager Components

- LeaveApplications.jsx
- TrainingManagement.jsx

Manager views also reuse shared components where appropriate.

## Main Pages

- LandingPage.jsx
- EmployeeDashboard.jsx
- HrDashboard.jsx
- ManagerDashboard.jsx

## Shared Components

Common.jsx provides reusable forms, tables, status indicators, messages and the application footer.

DashboardLayout.jsx provides shared dashboard navigation, workspace structure, statistics and notifications.

## Routing

React Router manages navigation between the landing page, authentication pages and protected dashboard.

## API Communication

The Fetch API sends asynchronous requests to the local Express backend.

JWT authentication tokens are maintained in application memory rather than browser persistent storage.

## User Interface

- Responsive navigation.
- Role-specific workspaces.
- Interactive forms.
- Search and filtering.
- Data tables.
- Notification panel.
- Dynamic statistics.
- Consistent copyright footer.

## Entry Point

Vite uses main.jsx as the application entry point.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
