const mongoose = require("mongoose");

const trainingSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        trainer: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },

        department: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "General"
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        assignedEmployees: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: [
                "SCHEDULED",
                "ONGOING",
                "COMPLETED",
                "CANCELLED"
            ],
            default: "SCHEDULED"
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

trainingSchema.index({ createdBy: 1 });

module.exports = mongoose.model(
    "Training",
    trainingSchema
);