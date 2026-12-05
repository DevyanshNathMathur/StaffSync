const Leave = require("../models/Leave");
const Employee = require("../models/Employee");
const Announcement = require("../models/Announcement");
const Training = require("../models/Training");
const Document = require("../models/Document");

const {
    teamIds,
    handleError
} = require("../utils/helpers");

async function listNotifications(req, res) {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        const notifications = [];

        function add(id, type, title, message, date) {
            notifications.push({
                id: String(id),
                type,
                title,
                message,
                date
            });
        }

        if (role === "EMPLOYEE") {
            const leaves = await Leave.find({
                employee: userId,
                status: {
                    $in: ["APPROVED", "REJECTED"]
                }
            })
                .sort({ reviewedAt: -1 })
                .limit(30);

            for (const leave of leaves) {
                add(
                    `leave-${leave._id}-${leave.status}`,
                    "LEAVE",
                    `Leave ${leave.status.toLowerCase()}`,
                    `Your ${leave.leaveType.toLowerCase()} leave request has been ${leave.status.toLowerCase()}.`,
                    leave.reviewedAt || leave.updatedAt
                );
            }

            const programs = await Training.find({
                assignedEmployees: userId,
                status: {
                    $ne: "CANCELLED"
                }
            })
                .sort({ updatedAt: -1 })
                .limit(30);

            for (const program of programs) {
                add(
                    `training-${program._id}`,
                    "TRAINING",
                    "Training assignment",
                    `You have been assigned to ${program.title}.`,
                    program.updatedAt
                );
            }

            const documents = await Document.find({
                employee: userId,
                status: {
                    $in: ["VERIFIED", "REJECTED"]
                }
            })
                .select("title status reviewedAt updatedAt")
                .sort({ reviewedAt: -1 })
                .limit(30);

            for (const document of documents) {
                add(
                    `document-${document._id}-${document.status}`,
                    "DOCUMENT",
                    `Document ${document.status.toLowerCase()}`,
                    `${document.title} has been ${document.status.toLowerCase()} by HR.`,
                    document.reviewedAt ||
                        document.updatedAt
                );
            }
        }

        if (role === "HR" || role === "MANAGER") {
            const filter = {
                status: "PENDING"
            };

            if (role === "MANAGER") {
                filter.employee = {
                    $in: await teamIds(userId)
                };
            }

            const leaves = await Leave.find(filter)
                .populate("employee", "name")
                .sort({ createdAt: -1 })
                .limit(30);

            for (const leave of leaves) {
                add(
                    `application-${leave._id}`,
                    "LEAVE",
                    "Pending leave application",
                    `${leave.employee?.name || "An employee"} has submitted a leave request.`,
                    leave.createdAt
                );
            }
        }

        if (role === "HR") {
            const employees = await Employee.find({
                employmentStatus: "ACTIVE"
            })
                .populate("user", "name role")
                .sort({ createdAt: -1 })
                .limit(20);

            for (const employee of employees) {
                if (employee.user?.role !== "EMPLOYEE") {
                    continue;
                }

                add(
                    `employee-${employee._id}`,
                    "EMPLOYEE",
                    "Employee account created",
                    `${employee.user.name} has joined the StaffSync directory.`,
                    employee.createdAt
                );
            }

            const documents = await Document.find({
                status: "PENDING"
            })
                .select("employee title createdAt")
                .populate("employee", "name")
                .sort({ createdAt: -1 })
                .limit(30);

            for (const document of documents) {
                add(
                    `document-review-${document._id}`,
                    "DOCUMENT",
                    "Document awaiting review",
                    `${document.employee?.name || "An employee"} submitted ${document.title}.`,
                    document.createdAt
                );
            }
        }

        const announcements = await Announcement.find({
            isPublished: true,
            audience: {
                $in: ["ALL", role]
            }
        })
            .sort({ createdAt: -1 })
            .limit(30);

        for (const announcement of announcements) {
            add(
                `announcement-${announcement._id}`,
                "ANNOUNCEMENT",
                "Company announcement",
                announcement.title,
                announcement.createdAt
            );
        }

        notifications.sort(
            (a, b) =>
                new Date(b.date) - new Date(a.date)
        );

        return res.json({
            success: true,
            records: notifications.slice(0, 50)
        });

    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    listNotifications
};