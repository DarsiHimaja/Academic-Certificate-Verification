const HashService = require("../services/hashService");
const blockchainService = require("../services/blockchainService");
const Certificate = require("../models/Certificate");

/**
 * Public verification intentionally returns no student name, student ID,
 * private file path, or downloadable document URL.
 */
const getPublicMetadata = async (certificateId) => {
  try {
    const cert = await Certificate.findOne({ certificateId }).select(
      "institution course certificateType issueDate blockchainTransactionHash createdAt revokedAt revocationTxHash"
    ).lean();
    if (!cert) return null;
    return {
      institution: cert.institution,
      course: cert.course,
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

exports.verifyByIdOrQr = async (req, res) => {
  try {
    const rawId = req.params.certificateId;
    if (!rawId || typeof rawId !== "string") {
      return res.status(400).json({ success: false, verificationStatus: "NOT FOUND", message: "Certificate ID is required" });
    }
    const certificateId = rawId.trim().toUpperCase();
    const onChainCert = await blockchainService.getCertificateFromChain(certificateId);
    if (!onChainCert || !onChainCert.exists) {
      return res.status(404).json({
        success: false, verificationStatus: "NOT FOUND",
        message: "No blockchain record exists for this certificate ID.", certificateId,
      });
    }

    const metadata = await getPublicMetadata(certificateId);
    const status = onChainCert.statusString === "REVOKED" ? "REVOKED" : "VALID";
    return res.status(200).json({
      success: true,
      verificationStatus: status,
      message: status === "REVOKED" ? "This certificate has been revoked." : "Certificate is active on the blockchain.",
      certificateId,
      blockchain: {
        certificateId: onChainCert.certificateId,
        documentHash: onChainCert.documentHash,
        issuer: onChainCert.issuer,
        timestamp: onChainCert.timestamp,
        registrationDate: new Date(onChainCert.timestamp * 1000).toISOString(),
        status: onChainCert.statusString,
        contractAddress: blockchainService.contractAddress,
        transactionHash: metadata ? metadata.blockchainTransactionHash : null,
        revocationTxHash: metadata ? metadata.revocationTxHash : null,
      },
      metadata,
    });
  } catch (err) {
    console.error("Verification by ID/QR error:", err.message);
    return res.status(503).json({
      success: false, verificationStatus: "ERROR",
      message: "Blockchain verification is temporarily unavailable.",
    });
  }
};

exports.verifyPdf = async (req, res) => {
  try {
    let { certificateId } = req.body || {};
    const file = req.file;
    if (!file || !file.buffer) {
      return res.status(400).json({ success: false, verificationStatus: "ERROR", message: "A PDF file is required" });
    }

    const computedHash = HashService.calculateHashFromBuffer(file.buffer);
    if (!certificateId || (typeof certificateId === "string" && !certificateId.trim())) {
      const matchCert = await Certificate.findOne({ documentHash: computedHash }).select("certificateId").lean();
      if (matchCert) certificateId = matchCert.certificateId;
    }
    if (typeof certificateId !== "string" || !certificateId.trim()) {
      return res.status(400).json({
        success: false, verificationStatus: "ERROR",
        message: "Certificate ID is required when it cannot be matched by document hash.",
      });
    }

    const cleanCertId = certificateId.trim().toUpperCase();
    const onChainCert = await blockchainService.getCertificateFromChain(cleanCertId);
    if (!onChainCert || !onChainCert.exists) {
      return res.status(404).json({
        success: false, verificationStatus: "NOT FOUND",
        message: "No blockchain record exists for this certificate ID.",
        certificateId: cleanCertId, computedHash,
      });
    }

    const metadata = await getPublicMetadata(cleanCertId);
    const hashesMatch = HashService.compareHashes(computedHash, onChainCert.documentHash);
    const status = onChainCert.statusString === "REVOKED"
      ? "REVOKED"
      : hashesMatch ? "VALID" : "TAMPERED";

    return res.status(200).json({
      success: true,
      verificationStatus: status,
      message: status === "VALID"
        ? "Document integrity verified. SHA-256 matches the blockchain record."
        : status === "TAMPERED"
          ? "The uploaded document does not match the registered document hash."
          : "This certificate has been revoked.",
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
        status: onChainCert.statusString,
        contractAddress: blockchainService.contractAddress,
        transactionHash: metadata ? metadata.blockchainTransactionHash : null,
        revocationTxHash: metadata ? metadata.revocationTxHash : null,
      },
      metadata,
    });
  } catch (err) {
    console.error("PDF verification error:", err.message);
    return res.status(503).json({
      success: false, verificationStatus: "ERROR",
      message: "Document verification is temporarily unavailable.",
    });
  }
};

exports.verifyCombined = async (req, res) => exports.verifyPdf(req, res);
