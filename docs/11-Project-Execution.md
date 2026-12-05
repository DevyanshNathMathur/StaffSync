# StaffSync - Project Execution

## Step 1: Open Project

Open the StaffSync folder in Visual Studio Code.

Ensure the required dependencies and local environment configuration are available.

## Step 2: Start MongoDB

Create a dedicated local database directory inside the project if it does not already exist.

Start MongoDB using the installed mongod executable with that directory as its database path.

Example Windows command from the project root:

```powershell
New-Item -ItemType Directory -Path "database-local" -Force
& "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath "$PWD\database-local" --bind_ip 127.0.0.1 --port 27017
```

Adjust the executable path according to the installed MongoDB version.

## Step 3: Start Backend

Open a second terminal.

```powershell
cd Server
node index.js
```

Backend address:

http://127.0.0.1:8000

## Step 4: Create Demonstration Accounts

If demonstration accounts do not exist, run the account creation utility from the Server directory.

```powershell
node utils/createDemoUsers.js
```

Generated passwords must remain private.

If the utility requires a separate terminal, open one in the Server directory while MongoDB is running.

## Step 5: Start Frontend

Open another terminal from the project root.

```powershell
cd Client
npm.cmd run dev
```

## Step 6: Open Application

Open the following address in a browser:

http://127.0.0.1:5173/

## Step 7: Access Workspaces

Sign in with an authorized fictional demonstration account.

The application provides separate dashboards for HR, employees and managers.

## Output Screenshots

Application screenshots should be placed in the screenshots directory after review.

Suggested screenshots:

1. Landing Page
2. Registration Page
3. Login Page
4. Employee Dashboard
5. Employee Leave Management
6. Employee Attendance
7. Employee Profile
8. HR Dashboard
9. Employee Management
10. Announcement Management
11. HR Attendance Overview
12. Manager Dashboard
13. Training Management
14. Document Management
15. Notification Panel

## Demonstration Video

The demonstration should cover the application overview, authentication, role-specific operations and major application features.

Do not display generated passwords, private configuration or personal information.

## Verification Status

Final consolidated functional and security testing is pending. Results must not be represented as passed without verification.

---

© 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
