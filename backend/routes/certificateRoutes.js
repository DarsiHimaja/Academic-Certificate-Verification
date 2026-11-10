const express = require("express");
const router = express.Router();
const certController = require("../controllers/certificateController");
const { protect, authorize } = require("../middleware/auth");

// Blockchain network status endpoint
router.get("/blockchain/status", certController.getBlockchainStatus);

// Certificate creation (ISSUER only)
router.post("/", protect, authorize("ISSUER"), certController.createCertificate);

// List certificates (ISSUER gets all, STUDENT gets own)
router.get("/", protect, certController.getCertificates);

// Certificate details
router.get("/:id", certController.getCertificateById);

// Revoke certificate (ISSUER only)
router.post("/:id/revoke", protect, authorize("ISSUER"), certController.revokeCertificate);

// Download certificate PDF
router.get("/:id/download", certController.downloadCertificatePdf);

// QR image
router.get("/:id/qr", certController.getCertificateQr);

module.exports = router;
