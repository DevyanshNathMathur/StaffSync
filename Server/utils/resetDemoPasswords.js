const path = require("node:path");
const crypto = require("node:crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

require("node:process").loadEnvFile(
    path.join(__dirname, "../.env")
);

const connectDB = require("../config/db");
const User = require("../models/User");

async function resetPasswords() {
    try {
        await connectDB();

        const accounts = [
            { email: "hr@staffsync.test", role: "HR" },
            { email: "manager@staffsync.test", role: "MANAGER" },
            { email: "employee@staffsync.test", role: "EMPLOYEE" }
        ];

        for (const account of accounts) {
            const password = crypto
                .randomBytes(8)
                .toString("hex");

            const passwordHash = await bcrypt.hash(
                password, 12
            );

            const user = await User.findOneAndUpdate(
                {
                    email: account.email,
                    role: account.role
                },
                {
                    $set: {
                        password: passwordHash
                    }
                }
            );

            if (user) {
                console.log("------------------------");
                console.log("Role:", account.role);
                console.log("Email:", account.email);
                console.log("Password:", password);
            } else {
                console.log(
                    "Account not found:", account.email
                );
            }
        }

        console.log("------------------------");
        console.log("Password reset completed.");

    } catch (error) {
        console.error("Password reset failed.");
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

resetPasswords();