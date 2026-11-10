const chai = require("chai");
const expect = chai.expect;
const request = require("supertest");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const { PDFDocument } = require("pdf-lib");

const app = require("../server");
const User = require("../models/User");
const Certificate = require("../models/Certificate");
const HashService = require("../services/hashService");
const PdfService = require("../services/pdfService");
const blockchainService = require("../services/blockchainService");

const TEST_MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/academic_verification_test";

describe("Backend API & Cryptographic Verification Tests", function () {
  this.timeout(20000);

  let issuerToken = "";
  let studentToken = "";
  let testCertId = "TEST-CERT-2026-999";
  let generatedPdfBuffer = null;
  let tamperedPdfBuffer = null;
  let originalHash = "";

  before(async function () {
    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(TEST_MONGODB_URI);
    }

    // Clean test collections
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Certificate.deleteMany({ certificateId: /TEST-CERT-.*/ });
  });

  after(async function () {
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Certificate.deleteMany({ certificateId: /TEST-CERT-.*/ });
    await mongoose.disconnect();
  });

  describe("1. Cryptographic Hashing Service (SHA-256)", function () {
    it("Should generate 64-character hex string from buffer", function () {
      const buffer = Buffer.from("Academic Document Integrity Verification", "utf8");
      const hash = HashService.calculateHashFromBuffer(buffer);
      expect(hash).to.be.a("string");
      expect(hash.length).to.equal(64);
      expect(/^[0-9a-f]{64}$/.test(hash)).to.be.true;
    });

    it("Should be deterministic and produce identical hashes for identical inputs", function () {
      const buffer1 = Buffer.from("Identical Certificate Content", "utf8");
      const buffer2 = Buffer.from("Identical Certificate Content", "utf8");
      expect(HashService.calculateHashFromBuffer(buffer1)).to.equal(
        HashService.calculateHashFromBuffer(buffer2)
      );
    });

    it("Should produce completely different hashes when a single byte is altered (Avalanche Effect)", function () {
      const original = Buffer.from("CGPA: 8.88", "utf8");
      const tampered = Buffer.from("CGPA: 9.88", "utf8");
      const hashA = HashService.calculateHashFromBuffer(original);
      const hashB = HashService.calculateHashFromBuffer(tampered);

      expect(hashA).to.not.equal(hashB);
      expect(HashService.compareHashes(hashA, hashB)).to.be.false;
    });

    it("Should correctly compare hashes case-insensitively", function () {
      const hashLower = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
      const hashUpper = "E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855";
      expect(HashService.compareHashes(hashLower, hashUpper)).to.be.true;
    });
  });

  describe("2. PDF Certificate Generator Service", function () {
    it("Should generate a valid PDF containing QR code", async function () {
      const { pdfBuffer, qrBuffer, verificationUrl } = await PdfService.generateCertificatePdf({
        certificateId: testCertId,
        studentName: "Test Student",
        studentId: "2026TEST01",
        course: "Computer Science",
        institution: "Test University",
        certificateType: "Degree",
        issueDate: "2026-05-15",
      });

      expect(pdfBuffer).to.be.an.instanceOf(Buffer);
      expect(pdfBuffer.length).to.be.greaterThan(1000);
      // Verify PDF header magic bytes '%PDF'
      expect(pdfBuffer.toString("utf8", 0, 4)).to.equal("%PDF");

      expect(qrBuffer).to.be.an.instanceOf(Buffer);
      expect(verificationUrl).to.include(`/verify/${testCertId}`);

      generatedPdfBuffer = pdfBuffer;
      originalHash = HashService.calculateHashFromBuffer(pdfBuffer);

      // Create a tampered PDF by loading and altering content/metadata
      const loadedDoc = await PDFDocument.load(pdfBuffer);
      loadedDoc.setTitle("TAMPERED CERTIFICATE DATA - CGPA MODIFIED");
      const modifiedBytes = await loadedDoc.save();
      tamperedPdfBuffer = Buffer.from(modifiedBytes);

      expect(tamperedPdfBuffer).to.not.deep.equal(generatedPdfBuffer);
      expect(HashService.calculateHashFromBuffer(tamperedPdfBuffer)).to.not.equal(originalHash);
    });
  });

  describe("3. Authentication Endpoints", function () {
    it("Should register a new ISSUER user", async function () {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Dean",
          email: "test_issuer@example.com",
          password: "password123",
          role: "ISSUER",
        });

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.token).to.be.a("string");
      expect(res.body.user.role).to.equal("ISSUER");
      issuerToken = res.body.token;
    });

    it("Should register a new STUDENT user", async function () {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Student",
          email: "test_student@example.com",
          password: "password123",
          role: "STUDENT",
          studentId: "2026TEST01",
        });

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.token).to.be.a("string");
      expect(res.body.user.role).to.equal("STUDENT");
      studentToken = res.body.token;
    });

    it("Should login successfully with valid credentials", async function () {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "test_issuer@example.com",
          password: "password123",
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.token).to.be.a("string");
    });

    it("Should reject login with invalid credentials", async function () {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "test_issuer@example.com",
          password: "wrongpassword",
        });

      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });

    it("Should fetch current user profile via GET /api/auth/me", async function () {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${issuerToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.user.email).to.equal("test_issuer@example.com");
    });
  });

  describe("4. Verification Logic Tests (NOT FOUND, TAMPERED, REVOKED, VALID)", function () {
    let originalGetCert;
    let originalContractAddress;
    let certDoc;

    before(async function () {
      originalGetCert = blockchainService.getCertificateFromChain;
      originalContractAddress = blockchainService.contractAddress;
      blockchainService.contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

      const dummyTx = "0x" + "1".repeat(64);
      certDoc = await Certificate.create({
        certificateId: testCertId,
        studentName: "Test Student",
        studentId: "2026TEST01",
        course: "Computer Science",
        institution: "Test University",
        certificateType: "Degree",
        issueDate: "2026-05-15",
        pdfPath: path.join(__dirname, "../uploads/test.pdf"),
        documentHash: originalHash,
        blockchainTransactionHash: dummyTx,
        contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        issuerBlockchainAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
        status: "ACTIVE",
      });

      blockchainService.getCertificateFromChain = async (id) => {
        if (id === testCertId) {
          const currentCert = await Certificate.findOne({ certificateId: testCertId });
          return {
            exists: true,
            certificateId: testCertId,
            documentHash: originalHash,
            issuer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
            timestamp: Math.floor(Date.now() / 1000),
            status: currentCert && currentCert.status === "ACTIVE" ? 0 : 1,
            statusString: currentCert ? currentCert.status : "ACTIVE",
          };
        }
        return { exists: false };
      };
    });

    after(function () {
      blockchainService.getCertificateFromChain = originalGetCert;
      blockchainService.contractAddress = originalContractAddress;
    });

    it("Should return NOT FOUND when verifying non-existent certificate ID", async function () {
      const res = await request(app).get("/api/verify/DOES-NOT-EXIST-999");
      expect(res.status).to.equal(404);
      expect(res.body.verificationStatus).to.equal("NOT FOUND");
      expect(res.body.message).to.include("NOT FOUND");
    });

    it("Should return NOT FOUND when uploading PDF for non-existent certificate ID", async function () {
      const res = await request(app)
        .post("/api/verify/pdf")
        .field("certificateId", "NON-EXISTENT-ID")
        .attach("pdf", generatedPdfBuffer, "test.pdf");

      expect(res.status).to.equal(404);
      expect(res.body.verificationStatus).to.equal("NOT FOUND");
    });

    it("Should return VALID for authentic PDF matching on-chain hash", async function () {
      const validRes = await request(app)
        .post("/api/verify/pdf")
        .field("certificateId", testCertId)
        .attach("pdf", generatedPdfBuffer, "original.pdf");

      expect(validRes.status).to.equal(200);
      expect(validRes.body.verificationStatus).to.equal("VALID");
      expect(validRes.body.hashesMatch).to.be.true;
    });

    it("Should return TAMPERED when uploaded PDF has altered bytes", async function () {
      const tamperedRes = await request(app)
        .post("/api/verify/pdf")
        .field("certificateId", testCertId)
        .attach("pdf", tamperedPdfBuffer, "tampered.pdf");

      expect(tamperedRes.status).to.equal(200);
      expect(tamperedRes.body.verificationStatus).to.equal("TAMPERED");
      expect(tamperedRes.body.hashesMatch).to.be.false;
    });

    it("Should return REVOKED when certificate status is REVOKED on blockchain", async function () {
      certDoc.status = "REVOKED";
      await certDoc.save();

      const revokedRes = await request(app)
        .post("/api/verify/pdf")
        .field("certificateId", testCertId)
        .attach("pdf", generatedPdfBuffer, "original.pdf");

      expect(revokedRes.status).to.equal(200);
      expect(revokedRes.body.verificationStatus).to.equal("REVOKED");
    });
  });
});
