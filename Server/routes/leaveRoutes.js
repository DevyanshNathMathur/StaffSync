const express = require("express");

const controller = require(
    "../controllers/leaveController"
);

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

router.get("/", controller.listLeaves);

router.post(
    "/",
    authorize("EMPLOYEE"),
    controller.applyLeave
);

router.patch(
    "/:id/review",
    authorize("HR", "MANAGER"),
    controller.reviewLeave
);

router.patch(
    "/:id/cancel",
    authorize("EMPLOYEE"),
    controller.cancelLeave
);

module.exports = router;