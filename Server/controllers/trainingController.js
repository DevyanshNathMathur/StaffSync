const Training = require("../models/Training");

const {
    validId,
    validDate,
    text,
    teamIds,
    handleError,
    fail
} = require("../utils/helpers");

async function listTraining(req, res) {
    try {
        const filter = {};

        if (req.user.role === "MANAGER") {
            filter.createdBy = req.user.id;
        }

        if (req.user.role === "EMPLOYEE") {
            filter.assignedEmployees = req.user.id;
        }

        const records = await Training.find(filter)
            .populate("createdBy", "name")
            .sort({ createdAt: -1 })
            .limit(200);

        if (req.user.role !== "EMPLOYEE") {
            await Training.populate(records, {
                path: "assignedEmployees",
                select: "name email"
            });
        }

        const result = records.map(record => {
            const data = record.toObject();

            if (req.user.role === "EMPLOYEE") {
                delete data.assignedEmployees;
            }

            return data;
        });

        res.json({
            success: true,
            records: result
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function validateTraining(req, res, body) {
    const title = text(body.title, 150);

    const description = text(
        body.description, 2000
    );

    if (
        !title ||
        !description ||
        !validDate(body.startDate) ||
        !validDate(body.endDate) ||
        body.endDate < body.startDate
    ) {
        fail(res, 400, "Invalid training information.");
        return null;
    }

    const assigned = body.assignedEmployees || [];

    if (
        !Array.isArray(assigned) ||
        assigned.length > 500 ||
        !assigned.every(validId)
    ) {
        fail(res, 400, "Invalid employee assignments.");
        return null;
    }

    const allowed = new Set(
        (await teamIds(req.user.id)).map(String)
    );

    if (!assigned.every(id => allowed.has(id))) {
        fail(
            res, 403,
            "Training can only be assigned to your team."
        );

        return null;
    }

    return {
        title,
        description,
        trainer: text(body.trainer),
        department: text(body.department) || "General",
        startDate: new Date(body.startDate),
        endDate: new Date(body.endDate),
        assignedEmployees: [...new Set(assigned)],
        status: body.status || "SCHEDULED"
    };
}

async function createTraining(req, res) {
    try {
        const data = await validateTraining(
            req, res, req.body || {}
        );

        if (!data) {
            return;
        }

        const record = await Training.create({
            ...data,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Training program created.",
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function updateTraining(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid training.");
        }

        const record = await Training.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!record) {
            return fail(res, 404, "Training unavailable.");
        }

        const existing = record.toObject();

        const body = {
            ...existing,

            startDate:
                record.startDate.toISOString().slice(0, 10),

            endDate:
                record.endDate.toISOString().slice(0, 10),

            assignedEmployees:
                record.assignedEmployees.map(String),

            ...(req.body || {})
        };

        const data = await validateTraining(req, res, body);

        if (!data) {
            return;
        }

        Object.assign(record, data);

        await record.save();

        res.json({
            success: true,
            message: "Training program updated.",
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function deleteTraining(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid training.");
        }

        const record = await Training.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!record) {
            return fail(res, 404, "Training unavailable.");
        }

        res.json({
            success: true,
            message: "Training program deleted."
        });

    } catch (error) {
        handleError(res, error);
    }
}

module.exports = {
    listTraining,
    createTraining,
    updateTraining,
    deleteTraining
};