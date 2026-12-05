const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const User = require("../models/User");
const Employee = require("../models/Employee");

function generateToken(user) {
    return jwt.sign(
        {
            sub: user._id.toString()
        },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "2h",
            issuer: "staffsync",
            audience: "staffsync-client"
        }
    );
}

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
    };
}

// Employee registration
async function register(req, res) {
    let createdUser = null;

    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (
            cleanName.length < 2 ||
            cleanName.length > 100 ||
            cleanEmail.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid name or email."
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters and must not exceed 72 bytes."
            });
        }

        const existing = await User.findOne({
            email: cleanEmail
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Registration unavailable for this email."
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        createdUser = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword,
            role: "EMPLOYEE",
            isActive: true
        });

        await Employee.create({
            user: createdUser._id,
            employeeId:
                "SS-" + crypto.randomBytes(6)
                    .toString("hex")
                    .toUpperCase(),
            department: "Unassigned",
            designation: "Employee"
        });

        return res.status(201).json({
            success: true,
            message: "Employee account created successfully.",
            user: publicUser(createdUser)
        });

    } catch (error) {
        if (createdUser) {
            await Employee.deleteOne({
                user: createdUser._id
            }).catch(() => {});

            await User.deleteOne({
                _id: createdUser._id
            }).catch(() => {});
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Registration unavailable."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
}

// User login
async function login(req, res) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            email.length > 150 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid login details."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user);

        return res.json({
            success: true,
            message: "Login successful.",
            token,
            user: publicUser(user)
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
}

// Current authenticated user
async function getProfile(req, res) {
    try {
        const employee = await Employee.findOne({
            user: req.user.id
        });

        return res.json({
            success: true,
            user: req.user,
            employee: employee || null
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Profile could not be retrieved."
        });
    }
}

module.exports = {
    register,
    login,
    getProfile
};