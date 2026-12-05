const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            immutable: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        category: {
            type: String,
            enum: [
                "CERTIFICATE",
                "EMPLOYMENT",
                "TRAINING",
                "OTHER"
            ],
            default: "OTHER"
        },

        content: {
            type: String,
            required: true,
            maxlength: 20000,
            select: false
        },

        fileName: {
            type: String,
            maxlength: 150,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "VERIFIED",
                "REJECTED"
            ],
            default: "PENDING"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        },

        reviewComment: {
            type: String,
            maxlength: 500,
            default: ""
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

documentSchema.index({
    employee: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "Document",
    documentSchema
);