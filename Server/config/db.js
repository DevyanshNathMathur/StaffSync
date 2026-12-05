const mongoose = require("mongoose");

async function connectDB() {
    const uri = process.env.MONGO_URI;

    const allowedUri =
        "mongodb://127.0.0.1:27017/staffsync";

    if (uri !== allowedUri) {
        throw new Error(
            "Only the local StaffSync database is permitted."
        );
    }

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
    });

    console.log("StaffSync database connected successfully.");
    console.log("Database mode: Local only.");
}

module.exports = connectDB;