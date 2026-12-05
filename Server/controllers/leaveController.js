const Leave = require("../models/Leave");
const Employee = require("../models/Employee");

const {
    validId,
    validDate,
    text,
    teamIds,
    handleError,
    fail
} = require("../utils/helpers");

async function applyLeave(req, res) {
    try {
        const {
            leaveType,
            startDate,
            endDate,
            reason
        } = req.body || {};

        const types = [
            "CASUAL",
            "SICK",
            "ANNUAL",
            "PERSONAL",
            "OTHER"
        ];

        if (
            !types.includes(leaveType) ||
            !validDate(startDate) ||
            !validDate(endDate) ||
            !text(reason, 1000)
        ) {
            return fail(
                res, 400,
                "Enter valid leave information."
            );
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start) {
            return fail(
                res, 400,
                "End date cannot precede start date."
            );
        }

        const totalDays =
            Math.floor((end - start) / 86400000) + 1;

        if (totalDays > 365) {
            return fail(
                res, 400,
                "Leave duration is too long."
            );
        }

        const overlapping = await Leave.exists({
            employee: req.user.id,
            status: {
                $in: ["PENDING", "APPROVED"]
            },
            startDate: { $lte: end },
            endDate: { $gte: start }
        });

        if (overlapping) {
            return fail(
                res, 409,
                "A leave request already overlaps these dates."
            );
        }

        const record = await Leave.create({
            employee: req.user.id,
            leaveType,
            startDate: start,
            endDate: end,
            totalDays,
            reason: text(reason, 1000)
        });

        res.status(201).json({
            success: true,
            message: "Leave application submitted.",
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function listLeaves(req, res) {
    try {
        const filter = {};

        if (req.user.role === "EMPLOYEE") {
            filter.employee = req.user.id;
        }

        if (req.user.role === "MANAGER") {
            filter.employee = {
                $in: await teamIds(req.user.id)
            };
        }

        const records = await Leave.find(filter)
            .populate("employee", "name email")
            .populate("reviewedBy", "name role")
            .sort({ createdAt: -1 })
            .limit(500);

        res.json({
            success: true,
            records
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function reviewLeave(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid leave request.");
        }

        const { status, comment } = req.body || {};

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return fail(res, 400, "Invalid decision.");
        }

        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return fail(res, 404, "Leave request not found.");
        }

        if (req.user.role === "MANAGER") {
            const employee = await Employee.exists({
                user: leave.employee,
                manager: req.user.id,
                employmentStatus: "ACTIVE"
            });

            if (!employee) {
                return fail(res, 403, "Access denied.");
            }
        }

        const record = await Leave.findOneAndUpdate(
            {
                _id: leave._id,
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
            { new: true }
        );

        if (!record) {
            return fail(
                res, 409,
                "Leave request has already been processed."
            );
        }

        res.json({
            success: true,
            message: "Leave request updated.",
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function cancelLeave(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid leave request.");
        }

        const record = await Leave.findOneAndUpdate(
            {
                _id: req.params.id,
                employee: req.user.id,
                status: "PENDING"
            },
            {
                $set: {
                    status: "CANCELLED"
                }
            },
            { new: true }
        );

        if (!record) {
            return fail(
                res, 404,
                "Pending leave request unavailable."
            );
        }

        res.json({
            success: true,
            message: "Leave application cancelled."
        });

    } catch (error) {
        handleError(res, error);
    }
}

module.exports = {
    applyLeave,
    listLeaves,
    reviewLeave,
    cancelLeave
};