const express = require("express");

const {
    register,
    login,
    getProfile
} = require("../controllers/authController");

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

// Local rate limiting
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;
const LIMIT = 30;

function authLimiter(req, res, next) {
    const now = Date.now();
    const key = req.ip;

    for (const [ip, record] of attempts) {
        if (record.expiresAt <= now) {
            attempts.delete(ip);
        }
    }

    let record = attempts.get(key);

    if (!record) {
        record = {
            count: 0,
            expiresAt: now + WINDOW
        };

        attempts.set(key, record);
    }

    if (record.count >= LIMIT) {
        return res.status(429).json({
            success: false,
            message: "Too many attempts. Please try again later."
        });
    }

    record.count++;
    next();
}

router.post("/register", authLimiter, register);

router.post("/login", authLimiter, login);

router.get("/me", authenticate, getProfile);

// Role authorization test routes
router.get(
    "/hr",
    authenticate,
    authorize("HR"),
    (req, res) => {
        res.json({
            success: true,
            message: "HR access granted."
        });
    }
);

router.get(
    "/manager",
    authenticate,
    authorize("MANAGER"),
    (req, res) => {
        res.json({
            success: true,
            message: "Manager access granted."
        });
    }
);

router.get(
    "/employee",
    authenticate,
    authorize("EMPLOYEE"),
    (req, res) => {
        res.json({
            success: true,
            message: "Employee access granted."
        });
    }
);

module.exports = router;