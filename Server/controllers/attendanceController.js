const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");

const {
    today,
    validDate,
    teamIds,
    handleError,
    fail
} = require("../utils/helpers");

// Support existing attendance records.
function getSessions(record) {
    if (record.sessions && record.sessions.length > 0) {
        return record.sessions.map(session => ({
            checkIn: session.checkIn,
            checkOut: session.checkOut,
            workingMinutes: session.workingMinutes || 0
        }));
    }

    if (record.checkIn) {
        return [
            {
                checkIn: record.checkIn,
                checkOut: record.checkOut || null,
                workingMinutes: record.workingMinutes || 0
            }
        ];
    }

    return [];
}

// Calculate total completed working minutes.
function totalMinutes(sessions) {
    return sessions.reduce(
        (total, session) =>
            total + (session.workingMinutes || 0),
        0
    );
}

// Protect against conflicting simultaneous updates.
function updateFilter(record) {
    return {
        _id: record._id,
        updatedAt: record.updatedAt,
        checkOut: record.checkOut || null,
        $expr: {
            $eq: [
                {
                    $size: {
                        $ifNull: ["$sessions", []]
                    }
                },
                record.sessions?.length || 0
            ]
        }
    };
}

async function checkIn(req, res) {
    try {
        const date = today();
        const now = new Date();
        const day = new Date(date + "T00:00:00Z");

        const approvedLeave = await Leave.exists({
            employee: req.user.id,
            status: "APPROVED",
            startDate: { $lte: day },
            endDate: { $gte: day }
        });

        if (approvedLeave) {
            return fail(
                res, 409,
                "You have approved leave for today."
            );
        }

        const openAttendance = await Attendance.exists({
            employee: req.user.id,
            checkIn: { $ne: null },
            checkOut: null
        });

        if (openAttendance) {
            return fail(
                res, 409,
                "You are already checked in. Please check out first."
            );
        }

        const record = await Attendance.findOne({
            employee: req.user.id,
            date
        });

        const newSession = {
            checkIn: now,
            checkOut: null,
            workingMinutes: 0
        };

        if (!record) {
            const created = await Attendance.create({
                employee: req.user.id,
                date,
                checkIn: now,
                checkOut: null,
                sessions: [newSession],
                workingMinutes: 0,
                status: "PRESENT"
            });

            return res.status(201).json({
                success: true,
                message: "Check-in recorded successfully.",
                record: created
            });
        }

        const sessions = getSessions(record);

        if (sessions.some(session => !session.checkOut)) {
            return fail(
                res, 409,
                "An attendance session is already active."
            );
        }

        sessions.push(newSession);

        const updated = await Attendance.findOneAndUpdate(
            updateFilter(record),
            {
                $set: {
                    sessions,
                    checkIn: sessions[0].checkIn,
                    checkOut: null,
                    workingMinutes: totalMinutes(sessions),
                    status: "PRESENT"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            return fail(
                res, 409,
                "Attendance changed. Please try again."
            );
        }

        return res.json({
            success: true,
            message: "New check-in session started successfully.",
            record: updated
        });

    } catch (error) {
        return handleError(res, error);
    }
}

async function checkOut(req, res) {
    try {
        const record = await Attendance.findOne({
            employee: req.user.id,
            checkIn: { $ne: null },
            checkOut: null
        }).sort({ date: -1 });

        if (!record) {
            return fail(
                res, 409,
                "No active check-in found."
            );
        }

        const sessions = getSessions(record);

        const activeSession = sessions.find(
            session => !session.checkOut
        );

        if (!activeSession) {
            return fail(
                res, 409,
                "No active attendance session found."
            );
        }

        const now = new Date();

        activeSession.checkOut = now;

        activeSession.workingMinutes = Math.max(
            0,
            Math.floor(
                (
                    now.getTime() -
                    new Date(activeSession.checkIn).getTime()
                ) / 60000
            )
        );

        const updated = await Attendance.findOneAndUpdate(
            updateFilter(record),
            {
                $set: {
                    sessions,
                    checkOut: now,
                    workingMinutes: totalMinutes(sessions),
                    status: "PRESENT"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            return fail(
                res, 409,
                "Attendance changed. Please try again."
            );
        }

        return res.json({
            success: true,
            message: "Check-out recorded successfully.",
            record: updated
        });

    } catch (error) {
        return handleError(res, error);
    }
}

async function listAttendance(req, res) {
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

        if (req.query.date) {
            if (!validDate(req.query.date)) {
                return fail(
                    res, 400,
                    "Invalid date."
                );
            }

            filter.date = req.query.date;
        }

        const records = await Attendance.find(filter)
            .populate("employee", "name email")
            .sort({ date: -1 })
            .limit(500);

        const result = records.map(record => {
            const data = record.toObject();

            const sessions = getSessions(record);

            return {
                ...data,
                sessions,
                sessionCount: sessions.length,
                isCheckedIn: sessions.some(
                    session => !session.checkOut
                ),
                workingMinutes: totalMinutes(sessions)
            };
        });

        return res.json({
            success: true,
            records: result
        });

    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    checkIn,
    checkOut,
    listAttendance
};