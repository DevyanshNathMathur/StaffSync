# StaffSync - User Flow

## Authentication and Dashboard Navigation

```mermaid
flowchart TD
    A[Open StaffSync] --> B[Landing Page]
    B --> C{Existing account?}
    C -->|No| D[Employee Registration]
    D --> E[Login Page]
    C -->|Yes| E
    E --> F[Enter Credentials]
    F --> G{Valid Account?}
    G -->|No| H[Display Error]
    H --> E
    G -->|Yes| I[Identify Role]
    I --> HR[HR Dashboard]
    I --> EMP[Employee Dashboard]
    I --> MGR[Manager Dashboard]
    HR --> J[HR Operations]
    EMP --> K[Employee Operations]
    MGR --> L[Manager Operations]
    J --> Z[Logout]
    K --> Z
    L --> Z
    Z --> E
```

## Attendance Workflow

```mermaid
flowchart TD
    A[Employee Dashboard] --> B[My Attendance]
    B --> C{Active Session?}
    C -->|No| D[Check In]
    D --> E[Working Session]
    C -->|Yes| E
    E --> F[Check Out]
    F --> G[Calculate Duration]
    G --> H[Update Daily Record]
    H --> I{Another Session?}
    I -->|Yes| D
    I -->|No| J[View Attendance History]
```

## Leave Workflow

```mermaid
flowchart TD
    A[Employee Applies for Leave] --> B[Validate Application]
    B --> C[Pending Application]
    C --> D[HR or Assigned Manager Review]
    C --> E[Employee Cancels]
    D --> F{Review Decision}
    F -->|Approve| G[Approved]
    F -->|Reject| H[Rejected]
    G --> I[Employee Notification]
    H --> I
```

## Training Workflow

```mermaid
flowchart TD
    A[Manager Dashboard] --> B[Create Training]
    B --> C[Enter Program Details]
    C --> D[Assign Team Employees]
    D --> E[Save Training Program]
    E --> F[Employee Notification]
    F --> G[View Assigned Training]
```

## Document Workflow

```mermaid
flowchart TD
    A[Employee Dashboard] --> B[My Documents]
    B --> C[Prepare Fictional Text Document]
    C --> D[Submit Document]
    D --> E[Pending Review]
    E --> F[HR Reviews Document]
    F --> G{Decision}
    G -->|Verify| H[Verified]
    G -->|Reject| I[Rejected]
    H --> J[Employee Notification]
    I --> J
```

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
