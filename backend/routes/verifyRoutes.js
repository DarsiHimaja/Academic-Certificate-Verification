const express = require("express");
const router = express.Router();
const verifyController = require("../controllers/verifyController");
const upload = require("../middleware/upload");
const validatePdf = require("../middleware/validatePdf");

router.get("/:certificateId", verifyController.verifyByIdOrQr);
router.post("/pdf", upload.single("pdf"), validatePdf, verifyController.verifyPdf);
router.post("/combined", upload.single("pdf"), validatePdf, verifyController.verifyCombined);

module.exports = router;
