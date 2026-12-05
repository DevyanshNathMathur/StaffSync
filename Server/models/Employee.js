const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        employeeId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        department: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "Unassigned"
        },

        designation: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "Employee"
        },

        phone: {
            type: String,
            trim: true,
            maxlength: 20,
            default: ""
        },

        joiningDate: {
            type: Date,
            default: Date.now
        },

        manager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        employmentStatus: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE"
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

employeeSchema.index({ department: 1 });
employeeSchema.index({ manager: 1 });

module.exports = mongoose.model(
    "Employee",
    employeeSchema
);