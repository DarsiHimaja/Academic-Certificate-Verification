const Certificate = require("../models/Certificate");
const PdfService = require("../services/pdfService");
const HashService = require("../services/hashService");
const blockchainService = require("../services/blockchainService");
const path = require("path");
const fs = require("fs");

/**
 * @route   POST /api/certificates
 * @desc    Create and register a new academic certificate on blockchain
 * @access  Private (ISSUER only)
 */
exports.createCertificate = async (req, res) => {
  try {
    const {
      certificateId,
      studentName,
      studentId,
      course,
      institution,
      certificateType,
      issueDate,
    } = req.body;

    // Validate required fields
    if (!studentName || !studentId || !course || !institution || !certificateType || !issueDate) {
      return res.status(400).json({
        success: false,
        message: "Missing required certificate fields",
      });
    }

    // Determine or generate unique Certificate ID
    let finalCertId = certificateId ? certificateId.trim().toUpperCase() : null;
    if (!finalCertId) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      finalCertId = `PVPSIT-${course.substring(0, 3).toUpperCase()}-2026-${randomSuffix}`;
    }

    // Check if certificate ID already exists in MongoDB
    const existingInDb = await Certificate.findOne({ certificateId: finalCertId });
    if (existingInDb) {
      return res.status(400).json({
        success: false,
        message: `Certificate with ID ${finalCertId} already exists in database`,
      });
    }

    // Check if certificate already exists on Blockchain
    const onChainCheck = await blockchainService.getCertificateFromChain(finalCertId);
    if (onChainCheck.exists) {
      return res.status(400).json({
        success: false,
        message: `Certificate with ID ${finalCertId} is already registered on blockchain`,
      });
    }

    // 1. Generate Final PDF with embedded QR Code
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const certPayload = {
      certificateId: finalCertId,
      studentName: studentName.trim(),
      studentId: studentId.trim(),
      course: course.trim(),
      institution: institution.trim(),
      certificateType: certificateType.trim(),
      issueDate: issueDate.trim(),
    };

    const { pdfBuffer, qrBuffer, verificationUrl } =
      await PdfService.generateCertificatePdf(certPayload, frontendUrl);

    // 2. Compute SHA-256 of the FINAL PDF bytes
    const documentHash = HashService.calculateHashFromBuffer(pdfBuffer);
    console.log(`[Certificate Creation] Calculated SHA-256 for ${finalCertId}: ${documentHash}`);

    // 3. Register on Hardhat Blockchain (real transaction)
    let blockchainResult;
    try {
      blockchainResult = await blockchainService.registerCertificateOnChain(
        finalCertId,
        documentHash
      );
    } catch (bcError) {
      console.error("[Certificate Creation] Blockchain error:", bcError);
      return res.status(503).json({
        success: false,
        message: bcError.message || "Blockchain service unavailable. Certificate registration cannot continue.",
      });
    }

    // 4. Save PDF and QR to uploads directory
    const uploadsDir = path.join(__dirname, "../uploads");
    const { pdfPath, qrCodePath, pdfRelativeUrl, qrRelativeUrl } =
      PdfService.savePdfAndQr(finalCertId, pdfBuffer, qrBuffer, uploadsDir);

    // 5. Store authoritative metadata record in MongoDB
    const newCertificate = await Certificate.create({
      certificateId: finalCertId,
      studentName: certPayload.studentName,
      studentId: certPayload.studentId,
      course: certPayload.course,
      institution: certPayload.institution,
      certificateType: certPayload.certificateType,
      issueDate: certPayload.issueDate,
      pdfPath,
      documentHash,
      blockchainTransactionHash: blockchainResult.transactionHash,
      contractAddress: blockchainResult.contractAddress,
      issuerBlockchainAddress: blockchainResult.issuerAddress,
      status: "ACTIVE",
      qrCodePath,
    });

    return res.status(201).json({
      success: true,
      message: "Academic certificate successfully created and recorded on blockchain",
      certificate: {
        ...newCertificate.toObject(),
        pdfDownloadUrl: `/api/certificates/${finalCertId}/download`,
        qrImageUrl: `/api/certificates/${finalCertId}/qr`,
        verificationUrl,
      },
      blockchain: {
        transactionHash: blockchainResult.transactionHash,
        blockNumber: blockchainResult.blockNumber,
        contractAddress: blockchainResult.contractAddress,
        issuerAddress: blockchainResult.issuerAddress,
        documentHash,
      },
    });
  } catch (err) {
    console.error("Create certificate error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to generate and register certificate",
      error: err.message,
    });
  }
};

/**
 * @route   GET /api/certificates
 * @desc    Get certificates (all for ISSUER, filtered for STUDENT)
 * @access  Private
 */
exports.getCertificates = async (req, res) => {
  try {
    let query = {};

    // If STUDENT, filter by their studentId or name
    if (req.user.role === "STUDENT") {
      if (req.user.studentId) {
        query.studentId = req.user.studentId;
      } else {
        query.studentName = new RegExp(req.user.name, "i");
      }
    } else {
      // If ISSUER, optional search filter
      const { search, status } = req.query;
      if (search) {
        query.$or = [
          { certificateId: new RegExp(search, "i") },
          { studentName: new RegExp(search, "i") },
          { studentId: new RegExp(search, "i") },
          { course: new RegExp(search, "i") },
        ];
      }
      if (status && ["ACTIVE", "REVOKED"].includes(status.toUpperCase())) {
        query.status = status.toUpperCase();
      }
    }

    const certificates = await Certificate.find(query).sort({ createdAt: -1 });

    const formatted = certificates.map((cert) => ({
      ...cert.toObject(),
      pdfDownloadUrl: `/api/certificates/${cert.certificateId}/download`,
      qrImageUrl: `/api/certificates/${cert.certificateId}/qr`,
      verificationUrl: `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify/${cert.certificateId}`,
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      certificates: formatted,
    });
  } catch (err) {
    console.error("Get certificates error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch certificates",
      error: err.message,
    });
  }
};

/**
 * @route   GET /api/certificates/:id
 * @desc    Get single certificate by ID with real-time on-chain status
 * @access  Public or Protected
 */
exports.getCertificateById = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();

    const cert = await Certificate.findOne({
      $or: [{ certificateId: certId }, { _id: certId.match(/^[0-9a-fA-F]{24}$/) ? certId : null }],
    });

    if (!cert) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found in database",
      });
    }

    // Query on-chain data to provide live blockchain evidence
    let onChainData = null;
    try {
      onChainData = await blockchainService.getCertificateFromChain(cert.certificateId);
      // Synchronize status if changed on-chain
      if (onChainData.exists && onChainData.statusString !== cert.status) {
        cert.status = onChainData.statusString;
        await cert.save();
      }
    } catch (e) {
      console.warn("Could not query blockchain for certificate details:", e.message);
    }

    return res.status(200).json({
      success: true,
      certificate: {
        ...cert.toObject(),
        pdfDownloadUrl: `/api/certificates/${cert.certificateId}/download`,
        qrImageUrl: `/api/certificates/${cert.certificateId}/qr`,
        verificationUrl: `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify/${cert.certificateId}`,
      },
      onChainData,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error fetching certificate",
      error: err.message,
    });
  }
};

/**
 * @route   POST /api/certificates/:id/revoke
 * @desc    Revoke certificate on blockchain and database
 * @access  Private (ISSUER only)
 */
exports.revokeCertificate = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();

    const cert = await Certificate.findOne({ certificateId: certId });
    if (!cert) {
      return res.status(404).json({
        success: false,
        message: `Certificate with ID ${certId} not found`,
      });
    }

    if (cert.status === "REVOKED") {
      return res.status(400).json({
        success: false,
        message: "Certificate is already revoked",
      });
    }

    // 1. Perform REAL blockchain revocation transaction
    let blockchainResult;
    try {
      blockchainResult = await blockchainService.revokeCertificateOnChain(certId);
    } catch (bcError) {
      console.error("[Revocation] Blockchain error:", bcError);
      return res.status(503).json({
        success: false,
        message: bcError.message || "Failed to execute revocation on blockchain",
      });
    }

    // 2. Update MongoDB record
    cert.status = "REVOKED";
    cert.revokedAt = new Date();
    cert.revocationTxHash = blockchainResult.transactionHash;
    await cert.save();

    return res.status(200).json({
      success: true,
      message: `Certificate ${certId} has been successfully REVOKED on the blockchain`,
      certificate: cert,
      blockchain: {
        revocationTxHash: blockchainResult.transactionHash,
        blockNumber: blockchainResult.blockNumber,
        status: "REVOKED",
      },
    });
  } catch (err) {
    console.error("Revocation error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to revoke certificate",
      error: err.message,
    });
  }
};

/**
 * @route   GET /api/certificates/:id/download
 * @desc    Download the official certificate PDF
 * @access  Public
 */
exports.downloadCertificatePdf = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateId: certId });

    if (!cert || !cert.pdfPath || !fs.existsSync(cert.pdfPath)) {
      return res.status(404).json({
        success: false,
        message: "Certificate PDF document file not found",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${cert.certificateId}.pdf"`
    );

    const fileStream = fs.createReadStream(cert.pdfPath);
    fileStream.pipe(res);
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error downloading certificate PDF",
      error: err.message,
    });
  }
};

/**
 * @route   GET /api/certificates/:id/qr
 * @desc    View or download QR code image
 * @access  Public
 */
exports.getCertificateQr = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateId: certId });

    if (!cert || !cert.qrCodePath || !fs.existsSync(cert.qrCodePath)) {
      return res.status(404).json({
        success: false,
        message: "QR code file not found",
      });
    }

    res.setHeader("Content-Type", "image/png");
    const fileStream = fs.createReadStream(cert.qrCodePath);
    fileStream.pipe(res);
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error fetching QR image",
      error: err.message,
    });
  }
};

/**
 * @route   GET /api/certificates/blockchain/status
 * @desc    Check node connection and contract details
 * @access  Public
 */
exports.getBlockchainStatus = async (req, res) => {
  try {
    const status = await blockchainService.checkConnection();
    return res.status(200).json({
      success: true,
      blockchain: status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error reading blockchain status",
      error: err.message,
    });
  }
};
