const chai = require("chai");
const expect = chai.expect;
const request = require("supertest");
const mongoose = require("mongoose");
const path = require("path");
const { PDFDocument } = require("pdf-lib");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-only-secret-with-at-least-32-characters";
const app = require("../server");
const User = require("../models/User");
const Certificate = require("../models/Certificate");
const HashService = require("../services/hashService");
const PdfService = require("../services/pdfService");
const blockchainService = require("../services/blockchainService");

const TEST_MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/academic_verification_test";

describe("Backend API & Cryptographic Verification Tests", function () {
  this.timeout(20000);
  let studentToken = "";
  const testCertId = "TEST-CERT-2026-999";
  let generatedPdfBuffer = null;
  let tamperedPdfBuffer = null;
  let originalHash = "";

  before(async function () {
    if (mongoose.connection.readyState === 0) await mongoose.connect(TEST_MONGODB_URI);
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Certificate.deleteMany({ certificateId: /TEST-CERT-.*/ });
  });

  after(async function () {
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Certificate.deleteMany({ certificateId: /TEST-CERT-.*/ });
    await mongoose.disconnect();
  });

  describe("1. Cryptographic Hashing Service (SHA-256)", function () {
    it("generates a 64-character hexadecimal SHA-256 hash", function () {
      const hash = HashService.calculateHashFromBuffer(Buffer.from("Academic Document Integrity Verification"));
      expect(hash).to.match(/^[0-9a-f]{64}$/);
    });
    it("is deterministic for identical bytes", function () {
      const a = Buffer.from("Identical Certificate Content");
      const b = Buffer.from("Identical Certificate Content");
      expect(HashService.calculateHashFromBuffer(a)).to.equal(HashService.calculateHashFromBuffer(b));
    });
    it("detects a one-byte change", function () {
      const a = HashService.calculateHashFromBuffer(Buffer.from("CGPA: 8.88"));
      const b = HashService.calculateHashFromBuffer(Buffer.from("CGPA: 9.88"));
      expect(a).not.to.equal(b);
      expect(HashService.compareHashes(a, b)).to.be.false;
    });
  });

  describe("2. PDF Certificate Generator Service", function () {
    it("generates a PDF with a QR code", async function () {
      const { pdfBuffer, qrBuffer, verificationUrl } = await PdfService.generateCertificatePdf({
        certificateId: testCertId, studentName: "Test Student", studentId: "2026TEST01",
        course: "Computer Science", institution: "Test University",
        certificateType: "Degree", issueDate: "2026-05-15",
      });
      expect(pdfBuffer.toString("ascii", 0, 5)).to.equal("%PDF-");
      expect(qrBuffer).to.be.instanceOf(Buffer);
      expect(verificationUrl).to.include(`/verify/${testCertId}`);
      generatedPdfBuffer = pdfBuffer;
      originalHash = HashService.calculateHashFromBuffer(pdfBuffer);
      const loadedDoc = await PDFDocument.load(pdfBuffer);
      loadedDoc.setTitle("TAMPERED CERTIFICATE DATA");
      tamperedPdfBuffer = Buffer.from(await loadedDoc.save());
      expect(HashService.calculateHashFromBuffer(tamperedPdfBuffer)).not.to.equal(originalHash);
    });
  });

  describe("3. Authentication and authorization", function () {
    it("forces public registrations to STUDENT even when ISSUER is requested", async function () {
      const res = await request(app).post("/api/auth/register").send({
        name: "Test Student", email: "test_student@example.com", password: "password123",
        role: "ISSUER", studentId: "2026TEST01",
      });
      expect(res.status).to.equal(201);
      expect(res.body.user.role).to.equal("STUDENT");
      studentToken = res.body.token;
    });
    it("does not expose a privileged role through public registration", async function () {
      const user = await User.findOne({ email: "test_student@example.com" });
      expect(user.role).to.equal("STUDENT");
    });
    it("logs in with valid credentials", async function () {
      const res = await request(app).post("/api/auth/login")
        .send({ email: "test_student@example.com", password: "password123" });
      expect(res.status).to.equal(200);
      expect(res.body.token).to.be.a("string");
    });
    it("rejects invalid credentials", async function () {
      const res = await request(app).post("/api/auth/login")
        .send({ email: "test_student@example.com", password: "wrongpassword" });
      expect(res.status).to.equal(401);
    });
    it("returns the authenticated profile", async function () {
      const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).to.equal(200);
      expect(res.body.user.role).to.equal("STUDENT");
    });
  });

  describe("4. Verification outcomes", function () {
    let originalGetCert;
    let originalContractAddress;
    let certDoc;
    before(async function () {
      originalGetCert = blockchainService.getCertificateFromChain;
      originalContractAddress = blockchainService.contractAddress;
      blockchainService.contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
      const dummyTx = "0x" + "1".repeat(64);
      certDoc = await Certificate.create({
        certificateId: testCertId, studentName: "Test Student", studentId: "2026TEST01",
        course: "Computer Science", institution: "Test University", certificateType: "Degree",
        issueDate: "2026-05-15", pdfPath: path.join(__dirname, "../uploads/test.pdf"),
        documentHash: originalHash, blockchainTransactionHash: dummyTx,
        contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        issuerBlockchainAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", status: "ACTIVE",
      });
      blockchainService.getCertificateFromChain = async (id) => {
        if (id !== testCertId) return { exists: false };
        const current = await Certificate.findOne({ certificateId: testCertId });
        return {
          exists: true, certificateId: testCertId, documentHash: originalHash,
          issuer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
          timestamp: Math.floor(Date.now() / 1000), status: current?.status === "ACTIVE" ? 0 : 1,
          statusString: current ? current.status : "ACTIVE",
        };
      };
    });
    after(function () {
      blockchainService.getCertificateFromChain = originalGetCert;
      blockchainService.contractAddress = originalContractAddress;
    });
    it("returns NOT FOUND for an unknown certificate", async function () {
      const res = await request(app).get("/api/verify/DOES-NOT-EXIST-999");
      expect(res.status).to.equal(404);
      expect(res.body.verificationStatus).to.equal("NOT FOUND");
    });
    it("returns VALID for the original PDF", async function () {
      const res = await request(app).post("/api/verify/pdf").field("certificateId", testCertId)
        .attach("pdf", generatedPdfBuffer, "original.pdf");
      expect(res.status).to.equal(200);
      expect(res.body.verificationStatus).to.equal("VALID");
    });
    it("returns TAMPERED for altered PDF bytes", async function () {
      const res = await request(app).post("/api/verify/pdf").field("certificateId", testCertId)
        .attach("pdf", tamperedPdfBuffer, "tampered.pdf");
      expect(res.status).to.equal(200);
      expect(res.body.verificationStatus).to.equal("TAMPERED");
    });
    it("returns REVOKED for a revoked certificate", async function () {
      certDoc.status = "REVOKED";
      await certDoc.save();
      const res = await request(app).post("/api/verify/pdf").field("certificateId", testCertId)
        .attach("pdf", generatedPdfBuffer, "original.pdf");
      expect(res.status).to.equal(200);
      expect(res.body.verificationStatus).to.equal("REVOKED");
    });
    it("rejects a non-PDF payload even if named .pdf", async function () {
      const res = await request(app).post("/api/verify/pdf")
        .attach("pdf", Buffer.from("not a PDF"), "fake.pdf");
      expect(res.status).to.equal(415);
    });
  });
});
