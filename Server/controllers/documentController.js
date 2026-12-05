const Document = require("../models/Document");

const {
    validId,
    text,
    handleError,
    fail
} = require("../utils/helpers");

async function listDocuments(req, res) {
    try {
        const filter =
            req.user.role === "HR"
                ? {}
                : { employee: req.user.id };

        const records = await Document.find(filter)
            .populate("employee", "name email")
            .populate("reviewedBy", "name")
            .sort({ createdAt: -1 })
            .limit(500);

        return res.json({
            success: true,
            records
        });

    } catch (error) {
        return handleError(res, error);
    }
}

async function createDocument(req, res) {
    try {
        const body = req.body || {};

        const title = text(body.title, 150);

        const category =
            body.category || "OTHER";

        const content = body.content;

        const fileName =
            text(body.fileName, 150);

        if (
            !title ||
            typeof content !== "string" ||
            !content.trim() ||
            content.length > 20000 ||
            Buffer.byteLength(content, "utf8") > 40000 ||
            content.includes("\0")
        ) {
            return fail(
                res, 400,
                "Enter valid document information."
            );
        }

        if (
            ![
                "CERTIFICATE",
                "EMPLOYMENT",
                "TRAINING",
                "OTHER"
            ].includes(category)
        ) {
            return fail(
                res, 400,
                "Invalid document category."
            );
        }

        if (
            fileName &&
            (
                !fileName.toLowerCase().endsWith(".txt") ||
                /[/\\]/.test(fileName)
            )
        ) {
            return fail(
                res, 400,
                "Only text documents are permitted."
            );
        }

        const count = await Document.countDocuments({
            employee: req.user.id
        });

        if (count >= 50) {
            return fail(
                res, 409,
                "Document storage limit reached."
            );
        }

        const record = await Document.create({
            employee: req.user.id,
            title,
            category,
            content,
            fileName,
            status: "PENDING"
        });

        return res.status(201).json({
            success: true,
            message: "Document submitted successfully.",
            id: record._id
        });

    } catch (error) {
        return handleError(res, error);
    }
}

async function viewDocument(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(
                res, 400,
                "Invalid document."
            );
        }

        const filter = {
            _id: req.params.id
        };

        if (req.user.role !== "HR") {
            filter.employee = req.user.id;
        }

        const record = await Document.findOne(filter)
            .select("+content")
            .populate("employee", "name");

        if (!record) {
            return fail(
                res, 404,
                "Document unavailable."
            );
        }

        return res.json({
            success: true,
            record
        });

    } catch (error) {
        return handleError(res, error);
    }
}

async function reviewDocument(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(
                res, 400,
                "Invalid document."
            );
        }

        const {
            status,
            comment
        } = req.body || {};

        if (
            !["VERIFIED", "REJECTED"].includes(status)
        ) {
            return fail(
                res, 400,
                "Invalid review status."
            );
        }

        const record = await Document.findOneAndUpdate(
            {
                _id: req.params.id,
                status: "PENDING"
            },
            {
                $set: {
                    status,
                    reviewedBy: req.user.id,
                    reviewedAt: new Date(),
                    reviewComment: text(comment, 500)
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!record) {
            return fail(
                res, 409,
                "Pending document unavailable."
            );
        }

        return res.json({
            success: true,
            message: "Document review completed."
        });

    } catch (error) {
        return handleError(res, error);
    }
}

async function deleteDocument(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(
                res, 400,
                "Invalid document."
            );
        }

        const record = await Document.findOneAndDelete({
            _id: req.params.id,
            employee: req.user.id
        });

        if (!record) {
            return fail(
                res, 404,
                "Document unavailable."
            );
        }

        return res.json({
            success: true,
            message: "Document removed successfully."
        });

    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    listDocuments,
    createDocument,
    viewDocument,
    reviewDocument,
    deleteDocument
};