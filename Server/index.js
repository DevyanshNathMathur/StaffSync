const express = require("express");
const mongoose = require("mongoose");
const path = require("node:path");

const {
    loadEnvFile
} = require("node:process");

loadEnvFile(path.join(__dirname, ".env"));

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const trainingRoutes = require("./routes/trainingRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const documentRoutes = require("./routes/documentRoutes");

const models = [
    require("./models/User"),
    require("./models/Employee"),
    require("./models/Attendance"),
    require("./models/Leave"),
    require("./models/Announcement"),
    require("./models/Training"),
    require("./models/Document")
];

const app = express();

const PORT = 8000;
const HOST = "127.0.0.1";
const CLIENT_ORIGIN = "http://127.0.0.1:5173";

app.disable("x-powered-by");

app.use((req, res, next) => {
    if (req.headers.host !== `${HOST}:${PORT}`) {
        return res.status(403).json({
            success: false,
            message: "Host not permitted."
        });
    }

    res.setHeader(
        "X-Content-Type-Options",
        "nosniff"
    );

    res.setHeader(
        "X-Frame-Options",
        "DENY"
    );

    res.setHeader(
        "Referrer-Policy",
        "no-referrer"
    );

    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    res.setHeader(
        "Content-Security-Policy",
        "default-src 'none'; frame-ancestors 'none'"
    );

    const origin = req.headers.origin;

    if (origin && origin !== CLIENT_ORIGIN) {
        return res.status(403).json({
            success: false,
            message: "Origin not permitted."
        });
    }

    if (origin === CLIENT_ORIGIN) {
        res.setHeader(
            "Access-Control-Allow-Origin",
            CLIENT_ORIGIN
        );

        res.setHeader(
            "Access-Control-Allow-Methods",
            "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        );

        res.setHeader(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization"
        );

        res.setHeader("Vary", "Origin");
    }

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.use(express.json({
    limit: "100kb"
}));

app.get("/", (req, res) => {
    res.json({
        success: true,
        application: "StaffSync",
        message: "StaffSync Backend Running",
        version: "1.0.0"
    });
});

app.get("/api/health", (req, res) => {
    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        server: "Running",
        database: connected
            ? "Connected"
            : "Disconnected",
        mode: "Local"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/training", trainingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/documents", documentRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found."
    });
});

app.use((err, req, res, next) => {
    if (err.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request is too large."
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid request format."
        });
    }

    console.error("StaffSync request error.");

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

async function startServer() {
    try {
        if (
            !process.env.JWT_SECRET ||
            !/^[a-f0-9]{128}$/i.test(
                process.env.JWT_SECRET
            )
        ) {
            throw new Error(
                "Invalid JWT secret configuration."
            );
        }

        await connectDB();

        await Promise.all(
            models.map(model => model.init())
        );

        console.log("Database models initialized.");

        const server = app.listen(
            PORT,
            HOST,
            () => {
                console.log("--------------------------------");
                console.log("StaffSync Backend Started");
                console.log(`http://${HOST}:${PORT}`);
                console.log("Database: Connected");
                console.log("Authentication: Enabled");
                console.log("Employee Management: Ready");
                console.log("Attendance Management: Ready");
                console.log("Leave Management: Ready");
                console.log("Announcements: Ready");
                console.log("Training Management: Ready");
                console.log("Dashboard Analytics: Ready");
                console.log("Notifications: Enabled");
                console.log("Document Management: Ready");
                console.log("Network: Localhost only");
                console.log("--------------------------------");
            }
        );

        server.on("error", error => {
            console.error(
                "Server error:",
                error.code
            );

            process.exit(1);
        });

    } catch (error) {
        console.error(
            "Startup failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();