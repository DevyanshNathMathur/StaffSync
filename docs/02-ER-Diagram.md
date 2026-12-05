# StaffSync - Entity Relationship Diagram

## Database Overview

StaffSync uses MongoDB collections to maintain user accounts, employee profiles, attendance, leave applications, announcements, training programs and documents.

Relationships are maintained using MongoDB ObjectId references.

## Logical ER Diagram

```mermaid
erDiagram
    USER ||--o| EMPLOYEE : has
    USER ||--o{ ATTENDANCE : records
    USER ||--o{ LEAVE : applies
    USER o|--o{ LEAVE : reviews
    USER ||--o{ ANNOUNCEMENT : publishes
    USER ||--o{ TRAINING : creates
    USER }o--o{ TRAINING : assigned_to
    USER ||--o{ DOCUMENT : submits
    USER o|--o{ DOCUMENT : reviews
    USER o|--o{ EMPLOYEE : manages

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        boolean isActive
    }

    EMPLOYEE {
        ObjectId _id PK
        ObjectId user FK
        string employeeId UK
        string department
        string designation
        string phone
        date joiningDate
        ObjectId manager FK
        string employmentStatus
    }

    ATTENDANCE {
        ObjectId _id PK
        ObjectId employee FK
        string date
        date checkIn
        date checkOut
        array sessions
        number workingMinutes
        string status
    }

    LEAVE {
        ObjectId _id PK
        ObjectId employee FK
        string leaveType
        date startDate
        date endDate
        number totalDays
        string reason
        string status
        ObjectId reviewedBy FK
        date reviewedAt
        string reviewComment
    }

    ANNOUNCEMENT {
        ObjectId _id PK
        string title
        string content
        string category
        string audience
        ObjectId postedBy FK
        boolean isPublished
    }

    TRAINING {
        ObjectId _id PK
        string title
        string description
        string trainer
        string department
        date startDate
        date endDate
        array assignedEmployees
        ObjectId createdBy FK
        string status
    }

    DOCUMENT {
        ObjectId _id PK
        ObjectId employee FK
        string title
        string category
        string content
        string fileName
        string status
        ObjectId reviewedBy FK
        date reviewedAt
        string reviewComment
    }
```

## Relationship Explanation

| Relationship | Description |
|---|---|
| User and Employee | A user may have one employee profile |
| Manager and Employee | A manager may supervise multiple employees |
| User and Attendance | An employee may have multiple daily attendance records |
| Attendance and Sessions | Multiple working sessions are embedded in one daily record |
| User and Leave | An employee may submit multiple leave applications |
| User and Announcement | HR may publish multiple announcements |
| User and Training | Multiple employees may be assigned to multiple training programs |
| User and Document | An employee may submit multiple documents |

MongoDB references represent logical relationships rather than relational database foreign-key constraints.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
