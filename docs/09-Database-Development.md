# StaffSync - Database Development

## Database Technology

StaffSync uses MongoDB, a document-oriented NoSQL database. Mongoose provides schema definitions, validation and database interaction.

## Database Name

staffsync

## Database Collections

| Collection | Purpose |
|---|---|
| users | Account information and authentication |
| employees | Employee profiles and organizational details |
| attendances | Daily attendance and embedded sessions |
| leaves | Leave applications and decisions |
| announcements | Organizational announcements |
| trainings | Training programs and assignments |
| documents | Submitted text documents and review status |

## Database Connection

The database connection is configured through the local environment file and Server/config/db.js.

The development database is restricted to the local MongoDB instance.

## Schema Design

### User

Stores account name, email, hashed password, role and active status.

### Employee

Stores employee ID, department, designation, contact information, joining date and reporting manager.

### Attendance

Stores a daily record for an employee with embedded working sessions, attendance status and completed working duration.

### Leave

Stores leave dates, reason, duration, status and review information.

### Announcement

Stores publication details, category and intended audience.

### Training

Stores program details, trainer, schedule and assigned employee references.

### Document

Stores submitted text content, category, owner and review information.

## Indexing

- Unique email for user accounts.
- Unique employee identifier.
- Unique employee profile reference.
- Compound unique attendance index for employee and date.
- Document index for employee and creation date.

## Data Handling

MongoDB ObjectId references are used to connect related collections.

Password hashes and document contents are excluded from ordinary queries where configured.

## Data Privacy

Development records should contain fictional information only.

The local database and its storage files are excluded from repository submission.

Database-level encryption at rest is not implemented by the application.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
