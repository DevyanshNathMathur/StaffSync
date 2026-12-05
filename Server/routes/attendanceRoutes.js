const express = require("express");

const controller = require(
    "../controllers/attendanceController"
);

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

router.get("/", controller.listAttendance);

router.post(
    "/check-in",
    authorize("EMPLOYEE"),
    controller.checkIn
);

router.post(
    "/check-out",
    authorize("EMPLOYEE"),
    controller.checkOut
);

module.exports = router;    