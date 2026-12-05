const Announcement = require("../models/Announcement");

const {
    validId,
    text,
    handleError,
    fail
} = require("../utils/helpers");

async function listAnnouncements(req, res) {
    try {
        const filter = req.user.role === "HR"
            ? {}
            : {
                isPublished: true,
                audience: {
                    $in: ["ALL", req.user.role]
                }
            };

        const records = await Announcement.find(filter)
            .populate("postedBy", "name role")
            .sort({ createdAt: -1 })
            .limit(200);

        res.json({
            success: true,
            records
        });

    } catch (error) {
        handleError(res, error);
    }
}

function announcementData(body) {
    return {
        title: text(body.title, 150),
        content: text(body.content, 3000),
        category: body.category || "GENERAL",
        audience: body.audience || "ALL",
        isPublished: body.isPublished !== false
    };
}

async function createAnnouncement(req, res) {
    try {
        const data = announcementData(req.body || {});

        if (!data.title || !data.content) {
            return fail(
                res, 400,
                "Title and announcement content are required."
            );
        }

        const record = await Announcement.create({
            ...data,
            postedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Announcement created.",
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function updateAnnouncement(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid announcement.");
        }

        const record = await Announcement.findById(
            req.params.id
        );

        if (!record) {
            return fail(res, 404, "Announcement not found.");
        }

        const data = announcementData({
            ...record.toObject(),
            ...(req.body || {})
        });

        Object.assign(record, data);

        await record.save();

        res.json({
            success: true,
            message: "Announcement updated.",
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function deleteAnnouncement(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid announcement.");
        }

        const record = await Announcement.findByIdAndDelete(
            req.params.id
        );

        if (!record) {
            return fail(res, 404, "Announcement not found.");
        }

        res.json({
            success: true,
            message: "Announcement deleted."
        });

    } catch (error) {
        handleError(res, error);
    }
}

module.exports = {
    listAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
};