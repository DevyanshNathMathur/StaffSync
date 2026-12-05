const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        checkIn: {
            type: Date,
            required: true
        },

        checkOut: {
            type: Date,
            default: null
        },

        workingMinutes: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        _id: false
    }
);

const attendanceSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        date: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/
        },

        checkIn: {
            type: Date,
            default: null
        },

        checkOut: {
            type: Date,
            default: null
        },

        sessions: {
            type: [sessionSchema],
            default: []
        },

        status: {
            type: String,
            enum: [
                "PRESENT",
                "ABSENT",
                "HALF_DAY",
                "ON_LEAVE"
            ],
            default: "PRESENT"
        },

        workingMinutes: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

attendanceSchema.index(
    {
        employee: 1,
        date: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "Attendance",
    attendanceSchema
);