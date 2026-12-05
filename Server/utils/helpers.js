const mongoose = require("mongoose");
const Employee = require("../models/Employee");

function validId(id) {
    return typeof id === "string" &&
        /^[a-f0-9]{24}$/i.test(id) &&
        mongoose.Types.ObjectId.isValid(id);
}

function text(value, maxLength = 100) {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim().slice(0, maxLength);
}

function validDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value + "T00:00:00.000Z");

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function today() {
    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

async function teamIds(managerId) {
    const employees = await Employee.find({
        manager: managerId,
        employmentStatus: "ACTIVE"
    }).select("user");

    return employees.map(employee => employee.user);
}

function handleError(res, error) {
    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A matching record already exists."
        });
    }

    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid record information."
        });
    }

    console.error("StaffSync operation failed.");

    return res.status(500).json({
        success: false,
        message: "The operation could not be completed."
    });
}

function fail(res, status, message) {
    return res.status(status).json({
        success: false,
        message
    });
}

module.exports = {
    validId,
    text,
    validDate,
    today,
    teamIds,
    handleError,
    fail
};