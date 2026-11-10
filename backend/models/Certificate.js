const mongoose = require("mongoose");

const CertificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: [true, "Certificate ID is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    studentId: {
      type: String,
      required: [true, "Student ID is required"],
      trim: true,
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    institution: {
      type: String,
      required: [true, "Institution is required"],
      trim: true,
    },
    certificateType: {
      type: String,
      required: [true, "Certificate type is required"],
      trim: true,
    },
    issueDate: {
      type: String,
      required: [true, "Issue date is required"],
    },
    pdfPath: {
      type: String,
      required: [true, "PDF path is required"],
    },
    documentHash: {
      type: String,
      required: [true, "Document SHA-256 hash is required"],
      trim: true,
    },
    blockchainTransactionHash: {
      type: String,
      required: [true, "Blockchain transaction hash is required"],
      trim: true,
    },
    contractAddress: {
      type: String,
      required: [true, "Contract address is required"],
      trim: true,
    },
    issuerBlockchainAddress: {
      type: String,
      required: [true, "Issuer blockchain address is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "REVOKED"],
      default: "ACTIVE",
    },
    qrCodePath: {
      type: String,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    revocationTxHash: {
      type: String,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Certificate", CertificateSchema);
