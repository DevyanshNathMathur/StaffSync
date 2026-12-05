const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        category: {
            type: String,
            enum: [
                "GENERAL",
                "NEWS",
                "EVENT",
                "POLICY",
                "IMPORTANT"
            ],
            default: "GENERAL"
        },

        audience: {
            type: String,
            enum: [
                "ALL",
                "EMPLOYEE",
                "MANAGER",
                "HR"
            ],
            default: "ALL"
        },

        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        isPublished: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

announcementSchema.index({ createdAt: -1 });

module.exports = mongoose.model(
    "Announcement",
    announcementSchema
);