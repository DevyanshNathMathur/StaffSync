# StaffSync - Roles and Responsibilities

## 1. HR Personnel

HR personnel manage organizational employee records and administrative operations.

Responsibilities:

- Create and update employee accounts.
- Assign reporting managers.
- Deactivate employee accounts.
- Review employee attendance.
- Review leave applications.
- Publish organizational announcements.
- Review submitted employee documents.
- View relevant notifications.

## 2. Employee

Employees use StaffSync for their individual workplace activities.

Responsibilities:

- Register and sign in.
- Update permitted profile information.
- Record attendance.
- View personal attendance history.
- Apply for leave.
- Cancel pending leave applications.
- View leave decisions.
- Read published announcements.
- View assigned training programs.
- Submit and manage personal application documents.

## 3. Manager

Managers supervise assigned employees and coordinate team development.

Responsibilities:

- View assigned team members.
- Review team attendance.
- Review team leave applications.
- Create and manage training programs.
- Assign training to team members.
- View relevant announcements and notifications.

## Access Control Matrix

| Operation | HR | Employee | Manager |
|---|---|---|---|
| Manage employee accounts | Yes | No | No |
| View assigned team | No | No | Yes |
| Mark own attendance | No | Yes | No |
| View organization attendance | Yes | No | No |
| View own attendance | No | Yes | No |
| View team attendance | No | No | Yes |
| Apply for leave | No | Yes | No |
| Review leave | Yes | No | Assigned team |
| Publish announcements | Yes | No | No |
| Read relevant announcements | Yes | Yes | Yes |
| Manage training | No | No | Own programs |
| View assigned training | No | Yes | No |
| Submit documents | No | Yes | No |
| Review employee documents | Yes | No | No |
| Edit own profile | Yes | Yes | Yes |

Role permissions are enforced through backend authentication and authorization middleware.

Public registration creates employee accounts only.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
