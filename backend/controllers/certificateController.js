const Certificate = require("../models/Certificate");
const PdfService = require("../services/pdfService");
const HashService = require("../services/hashService");
const blockchainService = require("../services/blockchainService");
const path = require("path");
const fs = require("fs");

exports.createCertificate = async (req, res) => {
  try {
    const { certificateId, studentName, studentId, course, institution, certificateType, issueDate } = req.body || {};
    if (![studentName, studentId, course, institution, certificateType, issueDate].every(v => typeof v === "string" && v.trim())) {
      return res.status(400).json({ success: false, message: "All certificate fields are required" });
    }
    const finalCertId = (typeof certificateId === "string" && certificateId.trim()
      ? certificateId.trim().toUpperCase()
      : `PVPSIT-${course.trim().substring(0, 3).toUpperCase()}-${new Date().getFullYear()}-${require("crypto").randomBytes(3).toString("hex").toUpperCase()}`);

    if (await Certificate.findOne({ certificateId: finalCertId })) {
      return res.status(409).json({ success: false, message: "Certificate ID already exists" });
    }
    const onChainCheck = await blockchainService.getCertificateFromChain(finalCertId);
    if (onChainCheck.exists) return res.status(409).json({ success: false, message: "Certificate ID already exists on blockchain" });

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const certPayload = {
      certificateId: finalCertId, studentName: studentName.trim(), studentId: studentId.trim(),
      course: course.trim(), institution: institution.trim(), certificateType: certificateType.trim(), issueDate: issueDate.trim(),
    };
    const { pdfBuffer, qrBuffer, verificationUrl } = await PdfService.generateCertificatePdf(certPayload, frontendUrl);
    const documentHash = HashService.calculateHashFromBuffer(pdfBuffer);
    const blockchainResult = await blockchainService.registerCertificateOnChain(finalCertId, documentHash);

    const uploadsDir = path.join(__dirname, "../uploads");
    const { pdfPath, qrCodePath } = PdfService.savePdfAndQr(finalCertId, pdfBuffer, qrBuffer, uploadsDir);
    const newCertificate = await Certificate.create({
      ...certPayload, pdfPath, documentHash,
      blockchainTransactionHash: blockchainResult.transactionHash,
      contractAddress: blockchainResult.contractAddress,
      issuerBlockchainAddress: blockchainResult.issuerAddress,
      status: "ACTIVE", qrCodePath,
    });

    return res.status(201).json({
      success: true, message: "Certificate registered successfully",
      certificate: {
        certificateId: newCertificate.certificateId, status: newCertificate.status,
        documentHash: newCertificate.documentHash, institution: newCertificate.institution,
        course: newCertificate.course, certificateType: newCertificate.certificateType,
        issueDate: newCertificate.issueDate,
        pdfDownloadUrl: `/api/certificates/${finalCertId}/download`,
        qrImageUrl: `/api/certificates/${finalCertId}/qr`, verificationUrl,
      },
      blockchain: {
        transactionHash: blockchainResult.transactionHash, blockNumber: blockchainResult.blockNumber,
        contractAddress: blockchainResult.contractAddress, issuerAddress: blockchainResult.issuerAddress, documentHash,
      },
    });
  } catch (err) {
    console.error("Create certificate error:", err.message);
    return res.status(500).json({ success: false, message: "Failed to generate and register certificate" });
  }
};

exports.getCertificates = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "STUDENT") {
      if (!req.user.studentId) return res.status(200).json({ success: true, count: 0, certificates: [] });
      query.studentId = req.user.studentId;
    } else {
      const { search, status } = req.query;
      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        query.$or = [
          { certificateId: new RegExp(escaped, "i") },
          { studentName: new RegExp(escaped, "i") },
          { studentId: new RegExp(escaped, "i") },
          { course: new RegExp(escaped, "i") },
        ];
      }
      if (status && ["ACTIVE", "REVOKED"].includes(status.toUpperCase())) query.status = status.toUpperCase();
    }
    const certificates = await Certificate.find(query).sort({ createdAt: -1 }).lean();
    const formatted = certificates.map(cert => ({
      certificateId: cert.certificateId, studentName: cert.studentName, studentId: cert.studentId,
      course: cert.course, institution: cert.institution, certificateType: cert.certificateType,
      issueDate: cert.issueDate, status: cert.status, documentHash: cert.documentHash,
      blockchainTransactionHash: cert.blockchainTransactionHash, createdAt: cert.createdAt,
      pdfDownloadUrl: `/api/certificates/${cert.certificateId}/download`,
      qrImageUrl: `/api/certificates/${cert.certificateId}/qr`,
      verificationUrl: `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify/${cert.certificateId}`,
    }));
    return res.status(200).json({ success: true, count: formatted.length, certificates: formatted });
  } catch (err) {
    console.error("Get certificates error:", err.message);
    return res.status(500).json({ success: false, message: "Failed to fetch certificates" });
  }
};

exports.getCertificateById = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateId: certId }).lean();
    if (!cert) return res.status(404).json({ success: false, message: "Certificate not found" });
    const onChainData = await blockchainService.getCertificateFromChain(certId);
    return res.status(200).json({
      success: true,
      certificate: {
        certificateId: cert.certificateId, institution: cert.institution, course: cert.course,
        certificateType: cert.certificateType, issueDate: cert.issueDate, status: onChainData.statusString,
        documentHash: cert.documentHash, blockchainTransactionHash: cert.blockchainTransactionHash,
        createdAt: cert.createdAt,
      },
      onChainData: {
        exists: onChainData.exists, issuer: onChainData.issuer, timestamp: onChainData.timestamp,
        statusString: onChainData.statusString, documentHash: onChainData.documentHash,
      },
    });
  } catch (err) {
    console.error("Get certificate error:", err.message);
    return res.status(503).json({ success: false, message: "Certificate details are temporarily unavailable" });
  }
};

exports.revokeCertificate = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateId: certId });
    if (!cert) return res.status(404).json({ success: false, message: "Certificate not found" });
    if (cert.status === "REVOKED") return res.status(409).json({ success: false, message: "Certificate is already revoked" });

    const blockchainResult = await blockchainService.revokeCertificateOnChain(certId);
    cert.status = "REVOKED";
    cert.revokedAt = new Date();
    cert.revocationTxHash = blockchainResult.transactionHash;
    await cert.save();
    return res.status(200).json({
      success: true, message: "Certificate revoked successfully",
      certificate: { certificateId: cert.certificateId, status: cert.status, revokedAt: cert.revokedAt },
      blockchain: { revocationTxHash: blockchainResult.transactionHash, blockNumber: blockchainResult.blockNumber, status: "REVOKED" },
    });
  } catch (err) {
    console.error("Revocation error:", err.message);
    return res.status(503).json({ success: false, message: "Certificate revocation is temporarily unavailable" });
  }
};

exports.downloadCertificatePdf = async (req, res) => {
  try {
    const certId = req.params.id.trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateId: certId });
    if (!cert || !cert.pdfPath || !fs.existsSync(cert.pdfPath)) {
      return res.status(404).json({ success: false, message: "Certificate PDF not found" });
    }
    if (req.user.role === "STUDENT" && (!req.user.studentId || req.user.studentId !== cert.studentId)) {
      return res.status(403).json({ success: false, message: "You cannot download another student's certificate" });
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", `attachment; filename="${cert.certificateId}.pdf"`);
    return fs.createReadStream(cert.pdfPath).pipe(res);
  } catch (err) {
    console.error("PDF download error:", err.message);
    return res.status(500).json({ success: false, message: "Certificate download failed" });
  }
};

exports.getCertificateQr = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateId: req.params.id.trim().toUpperCase() });
    if (!cert || !cert.qrCodePath || !fs.existsSync(cert.qrCodePath)) {
      return res.status(404).json({ success: false, message: "QR code not found" });
    }
    res.setHeader("Content-Type", "image/png");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return fs.createReadStream(cert.qrCodePath).pipe(res);
  } catch (err) {
    return res.status(500).json({ success: false, message: "QR code could not be retrieved" });
  }
};

exports.getBlockchainStatus = async (req, res) => {
  try {
    const status = await blockchainService.checkConnection();
    return res.status(200).json({ success: true, blockchain: status });
  } catch (err) {
    return res.status(503).json({ success: false, message: "Blockchain status is unavailable" });
  }
};
