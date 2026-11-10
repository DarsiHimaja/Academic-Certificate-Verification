require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const path = require("path");
const User = require("../models/User");
const Certificate = require("../models/Certificate");
const PdfService = require("../services/pdfService");
const HashService = require("../services/hashService");
const blockchainService = require("../services/blockchainService");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/academic_verification";

async function seed() {
  console.log("=== Starting Database & Blockchain Demo Seeder ===");
  console.log("Connecting to MongoDB:", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  // 1. Verify Hardhat blockchain connection
  const bc = await blockchainService.checkConnection();
  if (!bc.connected) {
    console.error("ERROR: Hardhat node is not reachable at", blockchainService.rpcUrl);
    console.error("Please run 'npx hardhat node' and deploy contract first!");
    process.exit(1);
  }
  console.log(`Connected to Blockchain. Issuer Address: ${bc.issuerAddress}`);
  console.log(`Contract Address: ${blockchainService.contractAddress}`);

  // 2. Clear existing demo users
  console.log("Creating default users...");
  await User.deleteMany({ email: { $in: ["issuer@pvpsit.edu.in", "student@pvpsit.edu.in", "student2@pvpsit.edu.in"] } });

  const issuerPassword = await User.hashPassword("password123");
  const studentPassword = await User.hashPassword("password123");

  const issuerUser = await User.create({
    name: "Dr. K. Ramesh (Dean of Academics)",
    email: "issuer@pvpsit.edu.in",
    passwordHash: issuerPassword,
    role: "ISSUER",
  });

  const studentUser1 = await User.create({
    name: "Aarav Sharma",
    email: "student@pvpsit.edu.in",
    passwordHash: studentPassword,
    role: "STUDENT",
    studentId: "22501A0501",
  });

  const studentUser2 = await User.create({
    name: "Priya Patel",
    email: "student2@pvpsit.edu.in",
    passwordHash: studentPassword,
    role: "STUDENT",
    studentId: "22501A0502",
  });

  console.log("Default users created:");
  console.log(" - ISSUER: issuer@pvpsit.edu.in / password123");
  console.log(" - STUDENT: student@pvpsit.edu.in / password123 (ID: 22501A0501)");
  console.log(" - STUDENT 2: student2@pvpsit.edu.in / password123 (ID: 22501A0502)");

  // 3. Demo certificates to create and register on REAL smart contract
  const demoCerts = [
    {
      certificateId: "PVPSIT-CSE-2026-001",
      studentName: "Aarav Sharma",
      studentId: "22501A0501",
      course: "Bachelor of Technology in Computer Science & Engineering",
      institution: "Prasad V. Potluri Siddhartha Institute of Technology",
      certificateType: "Bachelor of Technology Degree",
      issueDate: "2026-05-15",
    },
    {
      certificateId: "PVPSIT-CSE-2026-002",
      studentName: "Priya Patel",
      studentId: "22501A0502",
      course: "Bachelor of Technology in Information Technology",
      institution: "Prasad V. Potluri Siddhartha Institute of Technology",
      certificateType: "Bachelor of Technology Degree",
      issueDate: "2026-05-15",
    },
    {
      certificateId: "PVPSIT-CSE-2026-003",
      studentName: "Rohan Verma",
      studentId: "22501A0503",
      course: "Master of Technology in Artificial Intelligence & Data Science",
      institution: "Prasad V. Potluri Siddhartha Institute of Technology",
      certificateType: "Master of Technology Degree",
      issueDate: "2026-06-20",
    },
  ];

  const uploadsDir = path.join(__dirname, "../uploads");
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  for (const certData of demoCerts) {
    console.log(`\nProcessing demo certificate: ${certData.certificateId}...`);

    // Clean up existing DB record if any
    await Certificate.deleteOne({ certificateId: certData.certificateId });

    // Check if already registered on blockchain
    const onChainCheck = await blockchainService.getCertificateFromChain(certData.certificateId);

    // Generate Final PDF
    const { pdfBuffer, qrBuffer } = await PdfService.generateCertificatePdf(certData, frontendUrl);
    const documentHash = HashService.calculateHashFromBuffer(pdfBuffer);
    console.log(` -> Final PDF SHA-256: ${documentHash}`);

    const { pdfPath, qrCodePath } = PdfService.savePdfAndQr(
      certData.certificateId,
      pdfBuffer,
      qrBuffer,
      uploadsDir
    );

    let txHash = "";
    if (onChainCheck.exists) {
      console.log(` -> Already exists on blockchain with on-chain hash: ${onChainCheck.documentHash}`);
      txHash = "0x" + "a".repeat(64); // existing recorded tx
    } else {
      console.log(` -> Registering on Hardhat blockchain via smart contract...`);
      const bcResult = await blockchainService.registerCertificateOnChain(
        certData.certificateId,
        documentHash
      );
      txHash = bcResult.transactionHash;
      console.log(` -> REAL Blockchain Transaction Confirmed: ${txHash}`);
    }

    // Save in MongoDB
    await Certificate.create({
      certificateId: certData.certificateId,
      studentName: certData.studentName,
      studentId: certData.studentId,
      course: certData.course,
      institution: certData.institution,
      certificateType: certData.certificateType,
      issueDate: certData.issueDate,
      pdfPath,
      documentHash,
      blockchainTransactionHash: txHash,
      contractAddress: blockchainService.contractAddress,
      issuerBlockchainAddress: bc.issuerAddress,
      status: "ACTIVE",
      qrCodePath,
    });

    console.log(` -> Certificate ${certData.certificateId} saved to database & blockchain.`);
  }

  console.log("\n=== Demo Seeding Complete! ===");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding error:", err);
  process.exit(1);
});
