const express = require("express");

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const controller = require(
    "../controllers/documentController"
);

const router = express.Router();

router.use(authenticate);

router.get(
    "/",
    authorize("HR", "EMPLOYEE"),
    controller.listDocuments
);

router.post(
    "/",
    authorize("EMPLOYEE"),
    controller.createDocument
);

router.get(
    "/:id",
    authorize("HR", "EMPLOYEE"),
    controller.viewDocument
);

router.patch(
    "/:id/review",
    authorize("HR"),
    controller.reviewDocument
);

router.delete(
    "/:id",
    authorize("EMPLOYEE"),
    controller.deleteDocument
);

module.exports = router;