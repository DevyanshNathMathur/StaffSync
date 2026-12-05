const express = require("express");

const controller = require(
    "../controllers/announcementController"
);

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

router.get("/", controller.listAnnouncements);

router.post(
    "/",
    authorize("HR"),
    controller.createAnnouncement
);

router.put(
    "/:id",
    authorize("HR"),
    controller.updateAnnouncement
);

router.delete(
    "/:id",
    authorize("HR"),
    controller.deleteAnnouncement
);

module.exports = router;