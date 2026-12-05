const path = require("node:path");
const crypto = require("node:crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const { loadEnvFile } = require("node:process");

loadEnvFile(
    path.join(__dirname, "../.env")
);

const connectDB = require("../config/db");
const User = require("../models/User");
const Employee = require("../models/Employee");

async function createAccount({
    name,
    email,
    role,
    employeeId,
    department,
    designation,
    manager = null
}) {
    const existing = await User.findOne({ email });

    if (existing) {
        if (existing.role !== role) {
            throw new Error(
                "Existing account has an unexpected role."
            );
        }

        console.log(email + " already exists.");
        return existing;
    }

    const password =
        crypto.randomBytes(12).toString("hex");

    const passwordHash = await bcrypt.hash(
        password,
        12
    );

    const user = await User.create({
        name,
        email,
        password: passwordHash,
        role
    });

    try {
        await Employee.create({
            user: user._id,
            employeeId,
            department,
            designation,
            manager
        });
    } catch (error) {
        await User.deleteOne({
            _id: user._id
        });

        throw error;
    }

    console.log("----------------------------");
    console.log("Role:", role);
    console.log("Email:", email);
    console.log("Password:", password);

    return user;
}

async function seed() {
    try {
        await connectDB();

        await createAccount({
            name: "Demo HR",
            email: "hr@staffsync.test",
            role: "HR",
            employeeId: "SS-HR-001",
            department: "Human Resources",
            designation: "HR Executive"
        });

        const manager = await createAccount({
            name: "Demo Manager",
            email: "manager@staffsync.test",
            role: "MANAGER",
            employeeId: "SS-MG-001",
            department: "Technology",
            designation: "Team Manager"
        });

        await createAccount({
            name: "Demo Employee",
            email: "employee@staffsync.test",
            role: "EMPLOYEE",
            employeeId: "SS-EM-001",
            department: "Technology",
            designation: "Software Associate",
            manager: manager._id
        });

        console.log("----------------------------");
        console.log("Demo account setup completed.");

    } catch (error) {
        console.error("Demo account setup failed.");
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seed();