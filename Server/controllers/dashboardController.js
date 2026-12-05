const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");
const Announcement = require("../models/Announcement");
const Training = require("../models/Training");

const {
    today,
    teamIds,
    handleError
} = require("../utils/helpers");

async function getDashboard(req, res) {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        let stats = {};

        if (role === "HR") {
            const [
                employees,
                presentToday,
                pendingLeaves,
                announcements
            ] = await Promise.all([
                Employee.countDocuments({
                    employmentStatus: "ACTIVE"
                }),

                Attendance.countDocuments({
                    date: today(),
                    status: "PRESENT"
                }),

                Leave.countDocuments({
                    status: "PENDING"
                }),

                Announcement.countDocuments({
                    isPublished: true
                })
            ]);

            stats = {
                employees,
                presentToday,
                pendingLeaves,
                announcements
            };
        }

        if (role === "EMPLOYEE") {
            const [
                attendanceDays,
                pendingLeaves,
                approvedLeaves,
                trainingPrograms,
                attendanceToday
            ] = await Promise.all([
                Attendance.countDocuments({
                    employee: userId,
                    status: "PRESENT"
                }),

                Leave.countDocuments({
                    employee: userId,
                    status: "PENDING"
                }),

                Leave.countDocuments({
                    employee: userId,
                    status: "APPROVED"
                }),

                Training.countDocuments({
                    assignedEmployees: userId
                }),

                Attendance.findOne({
                    employee: userId,
                    date: today()
                })
            ]);

            stats = {
                attendanceDays,
                pendingLeaves,
                approvedLeaves,
                trainingPrograms,
                attendanceToday
            };
        }

        if (role === "MANAGER") {
            const team = await teamIds(userId);

            const [
                presentToday,
                pendingLeaves,
                trainingPrograms
            ] = await Promise.all([
                Attendance.countDocuments({
                    employee: { $in: team },
                    date: today(),
                    status: "PRESENT"
                }),

                Leave.countDocuments({
                    employee: { $in: team },
                    status: "PENDING"
                }),

                Training.countDocuments({
                    createdBy: userId
                })
            ]);

            stats = {
                teamMembers: team.length,
                presentToday,
                pendingLeaves,
                trainingPrograms
            };
        }

        res.json({
            success: true,
            role,
            stats
        });

    } catch (error) {
        handleError(res, error);
    }
}

module.exports = {
    getDashboard
};