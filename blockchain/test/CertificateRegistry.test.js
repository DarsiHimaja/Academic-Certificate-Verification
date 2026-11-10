const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry Smart Contract", function () {
  let CertificateRegistry;
  let registry;
  let owner;
  let issuer;
  let nonIssuer;
  let student;

  const sampleCertId = "PVPSIT-CSE-2026-001";
  const sampleHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
  const tamperedHash = "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";

  beforeEach(async function () {
    [owner, issuer, nonIssuer, student] = await ethers.getSigners();

    CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    registry = await CertificateRegistry.deploy();
    await registry.waitForDeployment();

    // Authorize `issuer` account as an approved issuer
    await registry.connect(owner).authorizeIssuer(issuer.address);
  });

  describe("Deployment & Access Control", function () {
    it("Should set the correct owner", async function () {
      expect(await registry.owner()).to.equal(owner.address);
    });

    it("Owner should be an authorized issuer by default", async function () {
      expect(await registry.authorizedIssuers(owner.address)).to.equal(true);
    });

    it("Should allow owner to authorize a new issuer", async function () {
      expect(await registry.authorizedIssuers(issuer.address)).to.equal(true);
    });

    it("Should reject non-owner trying to authorize an issuer", async function () {
      await expect(
        registry.connect(nonIssuer).authorizeIssuer(student.address)
      ).to.be.revertedWith("Only contract owner can perform this action");
    });

    it("Should allow owner to revoke an authorized issuer", async function () {
      await registry.connect(owner).revokeIssuer(issuer.address);
      expect(await registry.authorizedIssuers(issuer.address)).to.equal(false);
    });

    it("Should prevent owner from revoking own issuer role", async function () {
      await expect(
        registry.connect(owner).revokeIssuer(owner.address)
      ).to.be.revertedWith("Cannot revoke contract owner");
    });
  });

  describe("Certificate Registration", function () {
    it("Should allow authorized issuer to register a certificate", async function () {
      const tx = await registry.connect(issuer).registerCertificate(sampleCertId, sampleHash);
      const receipt = await tx.wait();

      expect(await registry.certificateExists(sampleCertId)).to.equal(true);

      const cert = await registry.getCertificate(sampleCertId);
      expect(cert.certificateId).to.equal(sampleCertId);
      expect(cert.documentHash).to.equal(sampleHash);
      expect(cert.issuer).to.equal(issuer.address);
      expect(cert.status).to.equal(0); // Status.ACTIVE
      expect(cert.timestamp).to.be.greaterThan(0);
    });

    it("Should prevent duplicate certificate IDs", async function () {
      await registry.connect(issuer).registerCertificate(sampleCertId, sampleHash);

      await expect(
        registry.connect(issuer).registerCertificate(sampleCertId, sampleHash)
      ).to.be.revertedWith("Certificate already registered");
    });

    it("Should reject registration with empty certificate ID or empty hash", async function () {
      await expect(
        registry.connect(issuer).registerCertificate("", sampleHash)
      ).to.be.revertedWith("Certificate ID cannot be empty");

      await expect(
        registry.connect(issuer).registerCertificate(sampleCertId, "")
      ).to.be.revertedWith("Document hash cannot be empty");
    });

    it("Should reject registration from unauthorized address", async function () {
      await expect(
        registry.connect(nonIssuer).registerCertificate(sampleCertId, sampleHash)
      ).to.be.revertedWith("Only authorized issuer can perform this action");
    });
  });

  describe("Certificate Retrieval & Existence", function () {
    beforeEach(async function () {
      await registry.connect(issuer).registerCertificate(sampleCertId, sampleHash);
    });

    it("Should correctly report existence for registered certificate", async function () {
      expect(await registry.certificateExists(sampleCertId)).to.equal(true);
    });

    it("Should return false for non-existent certificate", async function () {
      expect(await registry.certificateExists("NON-EXISTENT-ID")).to.equal(false);
    });

    it("Should revert getCertificate for non-existent certificate", async function () {
      await expect(
        registry.getCertificate("NON-EXISTENT-ID")
      ).to.be.revertedWith("Certificate does not exist");
    });

    it("Should increment total certificates count", async function () {
      expect(await registry.getTotalCertificates()).to.equal(1);
      await registry.connect(issuer).registerCertificate("PVPSIT-CSE-2026-002", sampleHash);
      expect(await registry.getTotalCertificates()).to.equal(2);
    });
  });

  describe("Certificate Verification", function () {
    beforeEach(async function () {
      await registry.connect(issuer).registerCertificate(sampleCertId, sampleHash);
    });

    it("Should return valid and match for authentic document hash", async function () {
      const result = await registry.verifyCertificate(sampleCertId, sampleHash);
      expect(result.exists).to.equal(true);
      expect(result.isHashMatch).to.equal(true);
      expect(result.status).to.equal(0); // Status.ACTIVE
      expect(result.onChainHash).to.equal(sampleHash);
      expect(result.issuer).to.equal(issuer.address);
    });

    it("Should detect tampered hash", async function () {
      const result = await registry.verifyCertificate(sampleCertId, tamperedHash);
      expect(result.exists).to.equal(true);
      expect(result.isHashMatch).to.equal(false);
      expect(result.status).to.equal(0); // Status.ACTIVE
    });

    it("Should return not exists for unknown certificate ID", async function () {
      const result = await registry.verifyCertificate("UNKNOWN-ID", sampleHash);
      expect(result.exists).to.equal(false);
      expect(result.isHashMatch).to.equal(false);
    });
  });

  describe("Certificate Revocation", function () {
    beforeEach(async function () {
      await registry.connect(issuer).registerCertificate(sampleCertId, sampleHash);
    });

    it("Should allow authorized issuer to revoke a certificate", async function () {
      await registry.connect(issuer).revokeCertificate(sampleCertId);

      const cert = await registry.getCertificate(sampleCertId);
      expect(cert.status).to.equal(1); // Status.REVOKED

      const verifyResult = await registry.verifyCertificate(sampleCertId, sampleHash);
      expect(verifyResult.exists).to.equal(true);
      expect(verifyResult.status).to.equal(1); // Status.REVOKED
    });

    it("Should reject revocation from unauthorized address", async function () {
      await expect(
        registry.connect(nonIssuer).revokeCertificate(sampleCertId)
      ).to.be.revertedWith("Only authorized issuer can perform this action");
    });

    it("Should reject revocation of non-existent certificate", async function () {
      await expect(
        registry.connect(issuer).revokeCertificate("UNKNOWN-ID")
      ).to.be.revertedWith("Certificate does not exist");
    });

    it("Should reject revocation of already revoked certificate", async function () {
      await registry.connect(issuer).revokeCertificate(sampleCertId);
      await expect(
        registry.connect(issuer).revokeCertificate(sampleCertId)
      ).to.be.revertedWith("Certificate is already revoked");
    });
  });
});
