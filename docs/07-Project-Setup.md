# StaffSync - Project Setup and Configuration

## Prerequisites

- Visual Studio Code.
- Compatible Node.js and npm installation.
- MongoDB Community Server.
- Git for version control and submission.

## Project Structure

```text
StaffSync/
    Client/
    Server/
    docs/
    screenshots/
    .gitignore
    README.md
```

A separate database-local directory is used during local development and must remain excluded from version control.

## Client Setup

Open the Client directory in a terminal.

```powershell
npm.cmd install
```

Main frontend dependencies:

- React
- React DOM
- React Router DOM
- Bootstrap
- Lucide React
- Vite

## Server Setup

Open the Server directory in a terminal.

```powershell
npm.cmd install
```

Main backend dependencies:

- Express
- Mongoose
- jsonwebtoken
- bcryptjs

## Environment Configuration

Create a local Server/.env file using the sanitized Server/.env.example template.

Configure the local MongoDB connection and generate a unique JWT secret.

A random secret may be generated locally using:

```powershell
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Keep the generated value private.

## Environment Variables

| Variable | Purpose |
|---|---|
| PORT | Backend port configuration |
| HOST | Local server address |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Private JWT signing secret |
| NODE_ENV | Application environment |
| CLIENT_ORIGIN | Frontend origin configuration |

The current server implementation uses fixed localhost networking values.

## Privacy Configuration

Do not commit actual environment files, generated passwords, private keys, local database files or sensitive documents.

Only a sanitized environment template should be included in the repository.

Dependency installation requires access to the package registry unless the packages are already available locally.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
