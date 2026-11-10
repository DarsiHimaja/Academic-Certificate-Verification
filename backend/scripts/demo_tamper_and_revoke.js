require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const fs = require("fs");
const path = require("path");
const { PDFDocument } = require("pdf-lib");
const blockchainService = require("../services/blockchainService");
const HashService = require("../services/hashService");
const PdfService = require("../services/pdfService");

async function runDemo() {
  console.log("\n========================================================");
  console.log("   LIVE BLOCKCHAIN DEMO: INTEGRITY, TAMPERING & REVOCATION");
  console.log("========================================================\n");

  const certId = "PVPSIT-DEMO-2026-LIVE";

  // 1. Generate Authentic Certificate PDF
  console.log(">>> STEP 1: Issuing Authentic Academic Certificate...");
  const { pdfBuffer, qrBuffer } = await PdfService.generateCertificatePdf({
    certificateId: certId,
    studentName: "Aditya Roy",
    studentId: "22501A0599",
    course: "Bachelor of Technology in Computer Science & Engineering",
    institution: "Prasad V. Potluri Siddhartha Institute of Technology",
    certificateType: "Bachelor of Technology Degree",
    issueDate: "2026-05-20",
  });

  const originalHash = HashService.calculateHashFromBuffer(pdfBuffer);
  console.log(`[Authentic PDF] Calculated SHA-256: ${originalHash}`);

  // 2. Register on Hardhat Blockchain
  console.log("\n>>> STEP 2: Executing Real Blockchain Transaction on Smart Contract...");
  const regReceipt = await blockchainService.registerCertificateOnChain(certId, originalHash);
  console.log(`[Smart Contract] Successfully Registered!`);
  console.log(`[Transaction Hash]: ${regReceipt.transactionHash}`);
  console.log(`[Block Number]:     ${regReceipt.blockNumber}`);
  console.log(`[Contract Address]: ${regReceipt.contractAddress}`);

  // 3. Test Verification of Original Authentic PDF
  console.log("\n>>> STEP 3: Verifying Original Authentic PDF...");
  const verify1 = await blockchainService.verifyCertificateOnChain(certId, originalHash);
  console.log(`[On-Chain Check] Exists:         ${verify1.exists}`);
  console.log(`[On-Chain Check] Hash Match:     ${verify1.isHashMatch}`);
  console.log(`[On-Chain Check] Status:         ${verify1.statusString}`);
  console.log(`[VERIFICATION RESULT]:           ${verify1.isHashMatch && verify1.statusString === "ACTIVE" ? "✓ VALID CERTIFICATE" : "FAILED"}`);

  // 4. Create Tampered / Modified PDF
  console.log("\n>>> STEP 4: Simulating Academic Tampering / Forgery...");
  // Load original PDF document and alter its bytes (e.g. metadata or added text)
  const doc = await PDFDocument.load(pdfBuffer);
  const firstPage = doc.getPages()[0];
  firstPage.drawText("TAMPERED GRADE: CGPA 9.99 (FORGED)", { x: 50, y: 50, size: 8 });
  doc.setTitle("FORGED ACADEMIC RECORD");
  const tamperedPdfBytes = await doc.save();
  const tamperedBuffer = Buffer.from(tamperedPdfBytes);

  const tamperedHash = HashService.calculateHashFromBuffer(tamperedBuffer);
  console.log(`[Tampered PDF]   Calculated SHA-256: ${tamperedHash}`);
  console.log(`[Hash Difference] Hashes Match?     ${originalHash === tamperedHash ? "YES" : "NO (DIFFERENT BYTES DETECTED!)"}`);

  // Verify Tampered PDF against Smart Contract
  console.log("\n>>> STEP 5: Verifying Tampered PDF on Blockchain...");
  const verifyTampered = await blockchainService.verifyCertificateOnChain(certId, tamperedHash);
  console.log(`[On-Chain Check] Exists:         ${verifyTampered.exists}`);
  console.log(`[On-Chain Check] Hash Match:     ${verifyTampered.isHashMatch}`);
  console.log(`[On-Chain Check] On-Chain Hash:  ${verifyTampered.onChainHash}`);
  console.log(`[On-Chain Check] Uploaded Hash:  ${tamperedHash}`);
  console.log(`[VERIFICATION RESULT]:           ${!verifyTampered.isHashMatch ? "⚠ TAMPERED CERTIFICATE DETECTED" : "UNEXPECTED"}`);

  // 5. Test Revocation on Blockchain
  console.log("\n>>> STEP 6: Executing Real Blockchain Revocation Transaction...");
  const revokeReceipt = await blockchainService.revokeCertificateOnChain(certId);
  console.log(`[Smart Contract] Revocation Confirmed!`);
  console.log(`[Revocation Tx]:   ${revokeReceipt.transactionHash}`);
  console.log(`[Block Number]:    ${revokeReceipt.blockNumber}`);

  // Verify Original PDF after revocation
  console.log("\n>>> STEP 7: Verifying Original PDF Post-Revocation...");
  const verifyRevoked = await blockchainService.verifyCertificateOnChain(certId, originalHash);
  console.log(`[On-Chain Check] Exists:         ${verifyRevoked.exists}`);
  console.log(`[On-Chain Check] Hash Match:     ${verifyRevoked.isHashMatch}`);
  console.log(`[On-Chain Check] Status:         ${verifyRevoked.statusString}`);
  console.log(`[VERIFICATION RESULT]:           ${verifyRevoked.statusString === "REVOKED" ? "⚠ REVOKED CERTIFICATE" : "UNEXPECTED"}`);

  // 6. Test Non-Existent Certificate ID
  console.log("\n>>> STEP 8: Verifying Non-Existent Certificate ID...");
  const verifyUnknown = await blockchainService.verifyCertificateOnChain("PVPSIT-FAKE-ID-999", originalHash);
  console.log(`[On-Chain Check] Exists:         ${verifyUnknown.exists}`);
  console.log(`[VERIFICATION RESULT]:           ${!verifyUnknown.exists ? "✕ CERTIFICATE NOT FOUND" : "UNEXPECTED"}`);

  console.log("\n========================================================");
  console.log("   ALL REAL BLOCKCHAIN SCENARIOS COMPLETED SUCCESSFULLY!");
  console.log("========================================================\n");
  process.exit(0);
}

runDemo().catch((err) => {
  console.error("Demo error:", err);
  process.exit(1);
});
