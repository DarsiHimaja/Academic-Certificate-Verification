const express = require("express");
const router = express.Router();
const certController = require("../controllers/certificateController");
const { protect, authorize } = require("../middleware/auth");

router.get("/blockchain/status", certController.getBlockchainStatus);
router.post("/", protect, authorize("ISSUER"), certController.createCertificate);
router.get("/", protect, certController.getCertificates);
router.get("/:id", certController.getCertificateById);
router.post("/:id/revoke", protect, authorize("ISSUER"), certController.revokeCertificate);
router.get("/:id/download", protect, certController.downloadCertificatePdf);
router.get("/:id/qr", certController.getCertificateQr);

module.exports = router;
