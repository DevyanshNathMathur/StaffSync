const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");

const User = require("../models/User");
const Employee = require("../models/Employee");

const {
    validId,
    text,
    teamIds,
    handleError,
    fail
} = require("../utils/helpers");

async function listEmployees(req, res) {
    try {
        const filter = {};

        if (req.user.role === "MANAGER") {
            filter.manager = req.user.id;
            filter.employmentStatus = "ACTIVE";
        }

        const records = await Employee.find(filter)
            .populate("user", "name email role isActive")
            .populate("manager", "name email")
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

async function listManagers(req, res) {
    try {
        const records = await User.find({
            role: "MANAGER",
            isActive: true
        }).select("name email role");

        res.json({
            success: true,
            records
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function createEmployee(req, res) {
    let created = null;

    try {
        const body = req.body || {};

        const name = text(body.name, 100);
        const email = text(
            body.email, 150
        ).toLowerCase();

        const password = body.password;

        const role = body.role || "EMPLOYEE";

        if (
            !name ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return fail(
                res, 400,
                "Enter valid employee details."
            );
        }

        if (
            !["EMPLOYEE", "MANAGER"].includes(role)
        ) {
            return fail(
                res, 400,
                "Invalid account role."
            );
        }

        if (await User.exists({ email })) {
            return fail(
                res, 409,
                "Email already registered."
            );
        }

        let manager = null;

        if (body.manager) {
            if (!validId(body.manager)) {
                return fail(
                    res, 400,
                    "Invalid manager."
                );
            }

            manager = await User.findOne({
                _id: body.manager,
                role: "MANAGER",
                isActive: true
            });

            if (!manager) {
                return fail(
                    res, 400,
                    "Manager unavailable."
                );
            }
        }

        created = await User.create({
            name,
            email,
            password: await bcrypt.hash(password, 12),
            role
        });

        const employee = await Employee.create({
            user: created._id,
            employeeId:
                "SS-" + crypto.randomBytes(6)
                    .toString("hex")
                    .toUpperCase(),

            department:
                text(body.department) || "Unassigned",

            designation:
                text(body.designation) || "Employee",

            phone: text(body.phone, 20),

            manager: manager ? manager._id : null
        });

        res.status(201).json({
            success: true,
            message: "Employee created successfully.",
            record: employee
        });

    } catch (error) {
        if (created) {
            await Employee.deleteOne({
                user: created._id
            }).catch(() => {});

            await User.deleteOne({
                _id: created._id
            }).catch(() => {});
        }

        handleError(res, error);
    }
}

async function updateEmployee(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid employee.");
        }

        const record = await Employee.findById(
            req.params.id
        );

        if (!record) {
            return fail(res, 404, "Employee not found.");
        }

        const user = await User.findById(record.user);

        if (!user || user.role === "HR") {
            return fail(res, 403, "Operation not permitted.");
        }

        const body = req.body || {};

        if (body.manager !== undefined) {
            if (body.manager === null || body.manager === "") {
                record.manager = null;
            } else {
                if (
                    !validId(body.manager) ||
                    body.manager === user._id.toString()
                ) {
                    return fail(res, 400, "Invalid manager.");
                }

                const manager = await User.findOne({
                    _id: body.manager,
                    role: "MANAGER",
                    isActive: true
                });

                if (!manager) {
                    return fail(res, 400, "Manager unavailable.");
                }

                record.manager = manager._id;
            }
        }

        if (typeof body.name === "string") {
            user.name = text(body.name);
        }

        if (typeof body.department === "string") {
            record.department = text(body.department);
        }

        if (typeof body.designation === "string") {
            record.designation = text(body.designation);
        }

        if (typeof body.phone === "string") {
            record.phone = text(body.phone, 20);
        }

        await user.validate();
        await record.validate();

        await record.save();
        await user.save();

        res.json({
            success: true,
            message: "Employee updated successfully."
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function deleteEmployee(req, res) {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid employee.");
        }

        const employee = await Employee.findById(
            req.params.id
        );

        if (!employee) {
            return fail(res, 404, "Employee not found.");
        }

        const user = await User.findById(employee.user);

        if (!user || user.role === "HR") {
            return fail(res, 403, "Operation not permitted.");
        }

        user.isActive = false;
        employee.employmentStatus = "INACTIVE";

        await user.save();
        await employee.save();

        res.json({
            success: true,
            message: "Employee account deactivated."
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function myProfile(req, res) {
    try {
        const record = await Employee.findOne({
            user: req.user.id
        })
        .populate("user", "name email role")
        .populate("manager", "name email");

        res.json({
            success: true,
            record
        });

    } catch (error) {
        handleError(res, error);
    }
}

async function updateProfile(req, res) {
    try {
        const body = req.body || {};

        const user = await User.findById(req.user.id);

        const employee = await Employee.findOne({
            user: req.user.id
        });

        if (!user || !employee) {
            return fail(res, 404, "Profile unavailable.");
        }

        if (typeof body.name === "string") {
            user.name = text(body.name);
        }

        if (typeof body.phone === "string") {
            employee.phone = text(body.phone, 20);
        }

        await user.validate();
        await employee.validate();

        await user.save();
        await employee.save();

        res.json({
            success: true,
            message: "Profile updated successfully."
        });

    } catch (error) {
        handleError(res, error);
    }
}

module.exports = {
    listEmployees,
    listManagers,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    myProfile,
    updateProfile
};