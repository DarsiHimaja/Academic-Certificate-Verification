const HashService = require("../services/hashService");
const blockchainService = require("../services/blockchainService");
const Certificate = require("../models/Certificate");

/**
 * Helper to enrich response with database metadata if available
 */
const getDbDetails = async (certificateId) => {
  try {
    const cert = await Certificate.findOne({ certificateId });
    if (!cert) return null;
    return {
      studentName: cert.studentName,
      studentId: cert.studentId,
      course: cert.course,
      institution: cert.institution,
      certificateType: cert.certificateType,
      issueDate: cert.issueDate,
      blockchainTransactionHash: cert.blockchainTransactionHash,
      createdAt: cert.createdAt,
      revokedAt: cert.revokedAt,
      revocationTxHash: cert.revocationTxHash,
    };
  } catch (e) {
    return null;
  }
};

/**
 * @route   GET /api/verify/:certificateId
 * @desc    METHOD 1: Verify certificate directly via ID or QR decoded URL
 * @access  Public
 */
exports.verifyByIdOrQr = async (req, res) => {
  try {
    const rawId = req.params.certificateId;
    if (!rawId) {
      return res.status(400).json({
        success: false,
        verificationStatus: "NOT FOUND",
        message: "Certificate ID is required for verification",
      });
    }

    const certificateId = rawId.trim().toUpperCase();

    // 1. Query REAL on-chain data from Hardhat smart contract
    let onChainCert;
    try {
      onChainCert = await blockchainService.getCertificateFromChain(certificateId);
    } catch (bcError) {
      console.error("[Verify By ID] Blockchain error:", bcError);
      return res.status(503).json({
        success: false,
        verificationStatus: "ERROR",
        message: "Blockchain service unavailable. Could not query smart contract ledger.",
        error: bcError.message,
      });
    }

    // 2. If certificate does not exist on blockchain -> NOT FOUND
    if (!onChainCert || !onChainCert.exists) {
      return res.status(404).json({
        success: false,
        verificationStatus: "NOT FOUND",
        message: "✕ CERTIFICATE NOT FOUND: No blockchain record exists for this certificate ID.",
        certificateId,
      });
    }

    // 3. Fetch auxiliary off-chain info from database if present
    const dbDetails = await getDbDetails(certificateId);

    // 4. Check status on-chain
    if (onChainCert.statusString === "REVOKED") {
      return res.status(200).json({
        success: true,
        verificationStatus: "REVOKED",
        message: "⚠ REVOKED CERTIFICATE: This certificate was previously registered but has been revoked by the authorized issuer.",
        certificateId,
        blockchain: {
          certificateId: onChainCert.certificateId,
          documentHash: onChainCert.documentHash,
          issuer: onChainCert.issuer,
          timestamp: onChainCert.timestamp,
          registrationDate: new Date(onChainCert.timestamp * 1000).toISOString(),
          status: "REVOKED",
          contractAddress: blockchainService.contractAddress,
          transactionHash: dbDetails ? dbDetails.blockchainTransactionHash : null,
          revocationTxHash: dbDetails ? dbDetails.revocationTxHash : null,
        },
        metadata: dbDetails,
      });
    }

    // Certificate exists and is ACTIVE
    return res.status(200).json({
      success: true,
      verificationStatus: "VALID",
      message: "✓ VALID CERTIFICATE: Certificate is active and authentic on blockchain.",
      certificateId,
      blockchain: {
        certificateId: onChainCert.certificateId,
        documentHash: onChainCert.documentHash,
        issuer: onChainCert.issuer,
        timestamp: onChainCert.timestamp,
        registrationDate: new Date(onChainCert.timestamp * 1000).toISOString(),
        status: "ACTIVE",
        contractAddress: blockchainService.contractAddress,
        transactionHash: dbDetails ? dbDetails.blockchainTransactionHash : null,
      },
      metadata: dbDetails,
    });
  } catch (err) {
    console.error("Verification by ID/QR error:", err);
    return res.status(500).json({
      success: false,
      verificationStatus: "ERROR",
      message: "Server error during verification",
      error: err.message,
    });
  }
};

/**
 * @route   POST /api/verify/pdf
 * @desc    METHOD 2: Verify uploaded PDF document against Certificate ID
 * @access  Public
 */
exports.verifyPdf = async (req, res) => {
  try {
    let { certificateId } = req.body;
    const file = req.file;

    if (!file || !file.buffer) {
      return res.status(400).json({
        success: false,
        verificationStatus: "ERROR",
        message: "Authentic PDF file upload is required",
      });
    }

    // 1. Calculate SHA-256 of uploaded PDF buffer
    const computedHash = HashService.calculateHashFromBuffer(file.buffer);

    // If certificateId was not provided, auto-detect it
    if (!certificateId || certificateId.trim() === "") {
      // Try finding by exact documentHash in database
      const matchCert = await Certificate.findOne({ documentHash: computedHash });
      if (matchCert) {
        certificateId = matchCert.certificateId;
        console.log(`[PDF Verification] Auto-detected Certificate ID by hash: ${certificateId}`);
      } else {
        // Try searching inside PDF buffer for certificate ID pattern
        const bufStr = file.buffer.toString("binary");
        const idMatch = bufStr.match(/(PVPSIT-[A-Z0-9-]+|PVPST-[A-Z0-9-]+)/i);
        if (idMatch) {
          certificateId = idMatch[1].toUpperCase();
          console.log(`[PDF Verification] Auto-detected Certificate ID from PDF text: ${certificateId}`);
        }
      }
    }

    if (!certificateId) {
      return res.status(400).json({
        success: false,
        verificationStatus: "ERROR",
        message: "Certificate ID could not be auto-detected from PDF. Please enter the Certificate ID manually.",
        computedHash,
      });
    }

    const cleanCertId = certificateId.trim().toUpperCase();
    console.log(`[PDF Verification] Verifying file hash for ${cleanCertId}: ${computedHash}`);

    // 2. Query REAL smart contract on blockchain
    let onChainCert;
    try {
      onChainCert = await blockchainService.getCertificateFromChain(cleanCertId);
    } catch (bcError) {
      console.error("[PDF Verification] Blockchain error:", bcError);
      return res.status(503).json({
        success: false,
        verificationStatus: "ERROR",
        message: "Blockchain service unavailable. Could not verify on smart contract.",
        error: bcError.message,
      });
    }

    // NOT FOUND: Certificate ID does not exist on blockchain
    if (!onChainCert || !onChainCert.exists) {
      return res.status(404).json({
        success: false,
        verificationStatus: "NOT FOUND",
        message: "✕ CERTIFICATE NOT FOUND: No blockchain record exists for this certificate ID.",
        certificateId: cleanCertId,
        computedHash,
      });
    }

    const dbDetails = await getDbDetails(cleanCertId);
    const hashesMatch = HashService.compareHashes(computedHash, onChainCert.documentHash);

    // REVOKED: If status is REVOKED on blockchain
    if (onChainCert.statusString === "REVOKED") {
      return res.status(200).json({
        success: true,
        verificationStatus: "REVOKED",
        message: "⚠ REVOKED CERTIFICATE: This certificate was previously registered but has been revoked by the authorized issuer.",
        certificateId: cleanCertId,
        hashesMatch,
        computedHash,
        onChainHash: onChainCert.documentHash,
        blockchain: {
          certificateId: onChainCert.certificateId,
          documentHash: onChainCert.documentHash,
          issuer: onChainCert.issuer,
          timestamp: onChainCert.timestamp,
          registrationDate: new Date(onChainCert.timestamp * 1000).toISOString(),
          status: "REVOKED",
          contractAddress: blockchainService.contractAddress,
          transactionHash: dbDetails ? dbDetails.blockchainTransactionHash : null,
          revocationTxHash: dbDetails ? dbDetails.revocationTxHash : null,
        },
        metadata: dbDetails,
      });
    }

    // TAMPERED: Certificate exists on chain, but hash does not match
    if (!hashesMatch) {
      return res.status(200).json({
        success: true,
        verificationStatus: "TAMPERED",
        message: "⚠ TAMPERED CERTIFICATE: The uploaded document does not match the document hash registered on the blockchain.",
        certificateId: cleanCertId,
        hashesMatch: false,
        computedHash,
        onChainHash: onChainCert.documentHash,
        blockchain: {
          certificateId: onChainCert.certificateId,
          documentHash: onChainCert.documentHash,
          issuer: onChainCert.issuer,
          timestamp: onChainCert.timestamp,
          registrationDate: new Date(onChainCert.timestamp * 1000).toISOString(),
          status: onChainCert.statusString,
          contractAddress: blockchainService.contractAddress,
          transactionHash: dbDetails ? dbDetails.blockchainTransactionHash : null,
        },
        metadata: dbDetails,
      });
    }

    // VALID: Exists + Hash Matches + Status is ACTIVE
    return res.status(200).json({
      success: true,
      verificationStatus: "VALID",
      message: "✓ VALID CERTIFICATE: Document integrity verified. SHA-256 matches blockchain record.",
      certificateId: cleanCertId,
      hashesMatch: true,
      computedHash,
      onChainHash: onChainCert.documentHash,
      blockchain: {
        certificateId: onChainCert.certificateId,
        documentHash: onChainCert.documentHash,
        issuer: onChainCert.issuer,
        timestamp: onChainCert.timestamp,
        registrationDate: new Date(onChainCert.timestamp * 1000).toISOString(),
        status: "ACTIVE",
        contractAddress: blockchainService.contractAddress,
        transactionHash: dbDetails ? dbDetails.blockchainTransactionHash : null,
      },
      metadata: dbDetails,
    });
  } catch (err) {
    console.error("PDF verification error:", err);
    return res.status(500).json({
      success: false,
      verificationStatus: "ERROR",
      message: "Server error during PDF verification",
      error: err.message,
    });
  }
};

/**
 * @route   POST /api/verify/combined
 * @desc    METHOD 3: QR (or scanned Certificate ID) + PDF Verification
 * @access  Public
 */
exports.verifyCombined = async (req, res) => {
  // Uses the same rigorous verification logic as verifyPdf
  return exports.verifyPdf(req, res);
};
