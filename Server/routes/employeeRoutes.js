const express = require("express");

const controller = require(
    "../controllers/employeeController"
);

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

router.get(
    "/profile",
    controller.myProfile
);

router.put(
    "/profile",
    controller.updateProfile
);

router.get(
    "/managers",
    authorize("HR"),
    controller.listManagers
);

router.get(
    "/",
    authorize("HR", "MANAGER"),
    controller.listEmployees
);

router.post(
    "/",
    authorize("HR"),
    controller.createEmployee
);

router.put(
    "/:id",
    authorize("HR"),
    controller.updateEmployee
);

router.delete(
    "/:id",
    authorize("HR"),
    controller.deleteEmployee
);

module.exports = router;