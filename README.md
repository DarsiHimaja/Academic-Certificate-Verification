# Blockchain-Based Academic Document Forgery Detection and Verification Using Cryptographic Hashing

A complete, enterprise-grade, decentralized web application for academic certificate issuance, blockchain registration, QR-based verification, PDF-based byte forgery detection, and on-chain certificate revocation.

Powered by: **React + Vite + Node.js + Express + MongoDB + Solidity + Hardhat + Ethers.js + SHA-256**

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [System Architecture](#system-architecture)
4. [Technology Stack](#technology-stack)
5. [Folder Structure](#folder-structure)
6. [Prerequisites](#prerequisites)
7. [Environment Variables](#environment-variables)
8. [Step-by-Step Setup Guide](#step-by-step-setup-guide)
   - [Hardhat Blockchain Setup](#1-blockchain--smart-contract-setup)
   - [Backend Setup & Seeding](#2-backend-setup--seeding)
   - [Frontend Setup](#3-frontend-setup)
9. [Running the Complete System](#running-the-complete-system)
10. [Verification Workflows](#verification-workflows)
    - [Method 1: Certificate ID / QR Verification](#method-1--certificate-id--qr-verification)
    - [Method 2: Certificate ID + PDF Document](#method-2--certificate-id--pdf-document)
    - [Method 3: QR Code + PDF Document (Combined)](#method-3--qr-code--pdf-document-combined)
11. [Certificate Creation & On-Chain Registration](#certificate-creation--on-chain-registration)
12. [Tampering Detection Demo](#tampering-detection-demo)
13. [Revocation Demo](#revocation-demo)
14. [Running the Test Suites](#running-the-test-suites)
15. [Security & Cryptography Details](#security--cryptography-details)
16. [Limitations & Future Scope](#limitations--future-scope)

---

## Project Overview

Academic certificate forgery and grade tampering pose severe integrity challenges to universities and employers worldwide. Traditional databases can be compromised, and paper credentials can be easily forged using digital editing software.

This system guarantees authenticity by combining:
1. **Exact PDF Byte Stream SHA-256 Cryptographic Hashing**: Any modification to a single character (e.g., changing CGPA from `8.88` to `9.88`) completely changes the SHA-256 digest (avalanche effect).
2. **Immutable Ethereum Smart Contract**: The SHA-256 digest is permanently recorded on an Ethereum smart contract (`CertificateRegistry.sol`), timestamped and signed by the authorized issuing authority's private key.
3. **Dynamic QR Verification**: Each credential contains a high-resolution QR code encoding a direct public verification URL.
4. **Decentralized Revocation**: Issuers can execute a real on-chain transaction to revoke credentials (for academic dishonesty or clerical error). Once revoked, the blockchain permanently marks it as `REVOKED`.

---

## Key Features

- **Real Hardhat Ethereum Blockchain**: No mocks, no simulated responses, and no hardcoded hashes. Real Ethereum JSON-RPC provider and signer transactions.
- **Solidity Smart Contract (`CertificateRegistry.sol`)**:
  - `registerCertificate(certificateId, documentHash)`
  - `verifyCertificate(certificateId, documentHash)`
  - `getCertificate(certificateId)`
  - `certificateExists(certificateId)`
  - `revokeCertificate(certificateId)`
  - `authorizeIssuer(issuerAddress)`
- **SHA-256 PDF Byte Integrity**: Directly hashes raw PDF bytes in-memory using Node.js `crypto`.
- **Automated High-Resolution PDF Generator**: Produces landscape academic certificates styled with gold foil borders, institutional seals, student roll numbers, and embedded QR codes.
- **Interactive QR Scanner & File Uploader**: Built with `html5-qrcode` to scan via webcam or upload image screenshots containing QR codes.
- **Role-Based Portals**:
  - **Issuer Portal**: Certificate creation, bulk viewing, real-time search, downloading, QR inspection, and on-chain revocation.
  - **Student Portal**: Access to own certificates, high-res QR display, and PDF downloads.
  - **Public Verifier Portal**: No authentication required. Instant verification via ID, QR scan, or PDF byte comparison.

---

## System Architecture

```text
               +-------------------------------------------------+
               |              React + Vite Frontend              |
               | (Public Verifier, Issuer Portal, Student Portal)|
               +-------------------------------------------------+
                                      |
                              HTTP REST Requests
                                      v
               +-------------------------------------------------+
               |               Node.js + Express API             |
               |                                                 |
               |  - Auth & Role Guard (JWT + bcrypt)             |
               |  - PDF Generation & QR Embedding (pdf-lib)      |
               |  - SHA-256 Exact Byte Hashing (crypto)          |
               |  - Ethers.js v6 Blockchain Service              |
               +-------------------------------------------------+
                     |                                   |
           Off-Chain Metadata                 Signed On-Chain Tx
                     v                                   v
          +--------------------+               +--------------------+
          |  MongoDB Database  |               |  Hardhat Ethereum  |
          |  (Users & Metadata)|               |   Smart Contract   |
          +--------------------+               | (Authoritative     |
                                               |  Immutable Ledger) |
                                               +--------------------+
```

---

## Technology Stack

- **Frontend**: React 18, Vite 5, React Router 6, Axios, Lucide React, HTML5-QRCode, QRCode.react, Canvas Confetti.
- **Backend**: Node.js v22, Express 4, MongoDB, Mongoose, JWT, bcryptjs, Multer, Node Crypto, PDF-Lib, QRCode, Ethers.js v6.
- **Blockchain**: Solidity 0.8.20, Hardhat 2.22, @nomicfoundation/hardhat-toolbox, Local Ethereum RPC node (port 8545).

---

## Folder Structure

```text
academic-document-verification/
├── blockchain/
│   ├── contracts/
│   │   └── CertificateRegistry.sol    # Solidity Smart Contract
│   ├── scripts/
│   │   └── deploy.js                  # Deploys contract & exports address/ABI
│   ├── test/
│   │   └── CertificateRegistry.test.js# 21 Hardhat Smart Contract Tests
│   ├── hardhat.config.js              # Hardhat configuration (Solidity 0.8.20)
│   ├── deployedAddress.json           # Real deployed contract info
│   └── package.json
│
├── backend/
│   ├── config/
│   │   └── contractConfig.json        # Auto-exported contract address & ABI
│   ├── controllers/
│   │   ├── authController.js          # Authentication (Login, Register)
│   │   ├── certificateController.js   # Creation, On-chain tx, Revocation
│   │   └── verifyController.js        # 3 Verification methods
│   ├── middleware/
│   │   ├── auth.js                    # JWT and role-based guards
│   │   └── upload.js                  # Multer in-memory PDF filter
│   ├── models/
│   │   ├── User.js                    # User schema (ISSUER, STUDENT)
│   │   └── Certificate.js             # Off-chain certificate metadata
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── certificateRoutes.js
│   │   └── verifyRoutes.js
│   ├── services/
│   │   ├── blockchainService.js       # Real Ethers.js integration
│   │   ├── hashService.js             # SHA-256 byte hashing
│   │   └── pdfService.js              # PDF creation with embedded QR
│   ├── scripts/
│   │   ├── seed.js                    # Seeds users & registers demo certificates on-chain
│   │   └── demo_tamper_and_revoke.js  # Live verification, tampering & revocation test
│   ├── test/
│   │   └── backend.test.js            # 15 Mocha/Chai/Supertest backend tests
│   ├── uploads/                       # Generated certificates & QR codes
│   ├── server.js                      # Express application entry point
│   ├── .env                           # Environment configuration
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx             # Topbar with live blockchain status
│   │   │   ├── Footer.jsx
│   │   │   ├── BlockchainBadge.jsx    # Real-time block height and contract info
│   │   │   ├── QrScannerModal.jsx     # HTML5 QR video camera & file scanner
│   │   │   └── VerificationResult.jsx # Rich evidence display (VALID/TAMPERED/REVOKED)
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Authentication state
│   │   ├── pages/
│   │   │   ├── HomePage.jsx           # Hero, workflow & demo cards
│   │   │   ├── LoginPage.jsx          # Role tabs & demo credentials fill
│   │   │   ├── VerifyPage.jsx         # Public 3-in-1 verification tool
│   │   │   ├── IssuerDashboard.jsx    # Overview metrics & recent records
│   │   │   ├── CreateCertificatePage.jsx # Certificate creation & blockchain registration
│   │   │   ├── IssuerCertificatesPage.jsx# Searchable certificate records & revocation
│   │   │   ├── CertificateDetailPage.jsx # QR preview, proofs, download & revocation
│   │   │   └── StudentDashboard.jsx   # Student credential locker & download
│   │   ├── services/
│   │   │   └── api.js                 # Axios API service
│   │   ├── App.jsx                    # Route configuration & route guards
│   │   ├── main.jsx
│   │   └── index.css                  # Custom academic design tokens
│   ├── index.html
│   ├── vite.config.js                 # Vite config with API proxy
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Prerequisites

Ensure you have installed:
- **Node.js**: v18+ (tested on Node v22.16.0)
- **npm**: v9+ (tested on npm 10.9.2)
- **MongoDB**: Community Server running on `mongodb://127.0.0.1:27017`

---

## Environment Variables

### Backend `.env` (`backend/.env`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/academic_verification
JWT_SECRET=super_secret_jwt_key_2026_academic_verification
FRONTEND_URL=http://localhost:5173
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545

# Hardhat Account #0 default private key
BLOCKCHAIN_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# Auto-populated upon running scripts/deploy.js
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

---

## Running the Complete System

To run the entire system end-to-end, open 4 separate terminals:

### Terminal 1: Start Hardhat Ethereum Node

```bash
cd academic-document-verification/blockchain
npx hardhat node
```
*Listens on `http://127.0.0.1:8545` and outputs 20 pre-funded test accounts.*

### Terminal 2: Deploy Smart Contract to Local Network

```bash
cd academic-document-verification/blockchain
npx hardhat run scripts/deploy.js --network localhost
```
*Deploys `CertificateRegistry.sol`, logs the deployed address, and automatically writes address and ABI to `backend/config/contractConfig.json` and updates `backend/.env`.*

### Terminal 3: Start Backend API

```bash
cd academic-document-verification/backend
# (Optional) Seed demo users & register real demo certificates on blockchain:
node scripts/seed.js

# Start backend server:
npm run dev
```
*Listens on `http://localhost:5000` and establishes connection with MongoDB and the Hardhat node.*

### Terminal 4: Start Frontend Client

```bash
cd academic-document-verification/frontend
npm run dev
```
*Access the application at `http://localhost:5173`.*

---

## Default Demo Credentials

| Role | Name | Email | Password | Details |
|---|---|---|---|---|
| **ISSUER** | Dr. K. Ramesh (Dean) | `issuer@pvpsit.edu.in` | `password123` | Can issue & revoke certificates |
| **STUDENT** | Aarav Sharma | `student@pvpsit.edu.in` | `password123` | ID: `22501A0501` |
| **STUDENT 2** | Priya Patel | `student2@pvpsit.edu.in` | `password123` | ID: `22501A0502` |

*(Quick-fill buttons are provided on the login page for instant authentication.)*

---

## Pre-Registered Demo Certificates

The seeder registers these authentic certificates directly on the smart contract:

1. **`PVPSIT-CSE-2026-001`**: Aarav Sharma (B.Tech Computer Science & Engineering)
2. **`PVPSIT-CSE-2026-002`**: Priya Patel (B.Tech Information Technology)
3. **`PVPSIT-CSE-2026-003`**: Rohan Verma (M.Tech Artificial Intelligence & Data Science)

---

## Verification Workflows

### Method 1 — Certificate ID / QR Verification
1. Navigate to `/verify`.
2. Enter the Certificate ID (e.g., `PVPSIT-CSE-2026-001`) or click **Scan QR** to scan with your webcam or upload a QR image.
3. Click **Verify Certificate**.
4. The backend queries the live smart contract via `getCertificate()`.
5. If exists and active, displays `✓ VALID ACADEMIC CERTIFICATE` along with the on-chain issuer address, block timestamp, and registration transaction hash.

### Method 2 — Certificate ID + PDF Document
1. Navigate to `/verify`.
2. Enter the Certificate ID (e.g., `PVPSIT-CSE-2026-001`).
3. Upload the student's downloaded PDF certificate.
4. Click **Verify Certificate**.
5. The backend computes `SHA-256(uploadedPDFBuffer)` and calls `verifyCertificate()` on the smart contract.
6. Displays `✓ VALID ACADEMIC CERTIFICATE` with confirmed byte integrity match.

### Method 3 — QR Code + PDF Document (Combined)
1. Click **Scan QR** on the verification page.
2. The scanner extracts the certificate ID from the barcode.
3. Upload the PDF certificate file.
4. Full two-factor verification verifies both the decoded QR identifier and cryptographic PDF byte match against the blockchain ledger.

---

## Tampering Detection Demo

1. In the Student or Issuer Dashboard, download the PDF for `PVPSIT-CSE-2026-001`.
2. Upload this original PDF on `/verify` -> Returns **`✓ VALID CERTIFICATE`**.
3. Now, modify the PDF (open with any PDF editor or use the automated demo script below).
4. Upload the modified PDF -> The backend calculates a different SHA-256 hash.
5. The system compares the uploaded hash against the immutable on-chain hash.
6. Returns **`⚠ TAMPERED CERTIFICATE DETECTED`**, showing the exact side-by-side hash mismatch.

To test this automatically in terminal:
```bash
cd academic-document-verification/backend
node scripts/demo_tamper_and_revoke.js
```

---

## Revocation Demo

1. Log in as Issuer (`issuer@pvpsit.edu.in` / `password123`).
2. Go to **Dashboard** or **All Certificates**.
3. Click **Revoke** on any active certificate.
4. Confirm revocation in the modal.
5. The backend invokes `revokeCertificate(certificateId)` on the smart contract.
6. The transaction confirms on Hardhat and status becomes `REVOKED (Status = 1)`.
7. Try verifying that certificate on the public `/verify` page.
8. The system returns **`⚠ REVOKED CERTIFICATE`**, proving that the credential was revoked on-chain even if someone holds an unmodified original PDF.

---

## Running the Test Suites

### 1. Smart Contract Tests (21 Passing Tests)

Tests contract deployment, authorized registration, duplicate prevention, retrieval, existence, cryptographic verification, revocation, unauthorized access prevention, and owner authorization:

```bash
cd academic-document-verification/blockchain
npx hardhat test
```

### 2. Backend API & Cryptographic Tests (15 Passing Tests)

Tests SHA-256 deterministic hashing, avalanche effect, PDF generation with QR embedding, JWT auth, valid verification, tampered verification, revoked status, and non-existent IDs:

```bash
cd academic-document-verification/backend
npm test
```

---

## Security & Cryptography Details

1. **In-Memory Hashing**: Uploaded PDFs are streamed into memory buffers; SHA-256 is computed before any storage, preventing file injection attacks.
2. **Avalanche Effect**: SHA-256 produces a drastically different 256-bit hash if even a single bit of the PDF document changes.
3. **No Private Keys on Frontend**: The Ethereum private key remains exclusively in the backend `.env`. The frontend never holds signing credentials.
4. **Privacy-Preserving On-Chain Records**: No student personal data (name, grades, ID) is stored on the public blockchain—only the certificate ID and the SHA-256 document hash are stored.

---

## Limitations & Future Scope

### Limitations
- The local Hardhat network runs in volatile mode unless configured with persistent storage or forking.
- Upload file size is currently capped at 15MB.

### Future Scope
- Deploying to Ethereum Sepolia or Polygon Testnet.
- Multi-signature issuance requiring dual confirmation from both the Dean and Controller of Examinations.
- IPFS integration for decentralized certificate document storage alongside blockchain metadata.
- Soulbound NFT (ERC-5192) standard support for non-transferable student degree tokens.

---

## License

This project is licensed under the MIT License.
