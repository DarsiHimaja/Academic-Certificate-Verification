const express = require("express");
const router = express.Router();
const verifyController = require("../controllers/verifyController");
const upload = require("../middleware/upload");

// METHOD 1: Verify via Certificate ID or Scanned QR string
router.get("/:certificateId", verifyController.verifyByIdOrQr);

// METHOD 2: Verify via Certificate ID + Uploaded PDF file
router.post("/pdf", upload.single("pdf"), verifyController.verifyPdf);

// METHOD 3: QR + PDF Combined verification
router.post("/combined", upload.single("pdf"), verifyController.verifyCombined);

module.exports = router;
