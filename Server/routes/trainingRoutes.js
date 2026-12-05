const express = require("express");

const controller = require(
    "../controllers/trainingController"
);

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

router.get("/", controller.listTraining);

router.post(
    "/",
    authorize("MANAGER"),
    controller.createTraining
);

router.put(
    "/:id",
    authorize("MANAGER"),
    controller.updateTraining
);

router.delete(
    "/:id",
    authorize("MANAGER"),
    controller.deleteTraining
);

module.exports = router;