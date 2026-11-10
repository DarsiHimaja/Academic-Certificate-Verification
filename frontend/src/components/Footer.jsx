import React from "react";
import { Shield, Link2, Cpu, CheckCircle } from "lucide-react";

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: "var(--primary-dark)",
      borderTop: "1px solid rgba(255,255,255,0.08)",
      color: "var(--text-light)",
      padding: "2.5rem 0 1.5rem",
      fontSize: "0.85rem",
      marginTop: "auto"
    }}>
      <div className="container">
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "2rem",
          marginBottom: "2rem"
        }}>
          <div>
            <div style={{
              fontFamily: "var(--font-serif)",
              fontSize: "1.1rem",
              fontWeight: 700,
              color: "#ffffff",
              marginBottom: "0.5rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
              <Shield size={18} color="var(--accent-gold)" />
              ACADEMIC DOCUMENT VERIFICATION
            </div>
            <p style={{ color: "#94a3b8", lineHeight: "1.6" }}>
              Decentralized ledger system for academic credential issuance,
              cryptographic integrity attestation via SHA-256 hashing, and instant
              forgery detection on an Ethereum-compatible smart contract.
            </p>
          </div>

          <div>
            <div style={{
              color: "var(--accent-gold-light)",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
              marginBottom: "0.75rem"
            }}>
              Core Architecture
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircle size={14} color="#10b981" />
                <span>SHA-256 PDF Byte Integrity</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircle size={14} color="#10b981" />
                <span>Solidity Smart Contract (CertificateRegistry)</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircle size={14} color="#10b981" />
                <span>Hardhat Local Ethereum Node</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircle size={14} color="#10b981" />
                <span>Ethers.js v6 Wallet & Transactions</span>
              </li>
            </ul>
          </div>

          <div>
            <div style={{
              color: "var(--accent-gold-light)",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
              marginBottom: "0.75rem"
            }}>
              Institution Accreditation
            </div>
            <p style={{ color: "#94a3b8", lineHeight: "1.6" }}>
              Prasad V. Potluri Siddhartha Institute of Technology (Autonomous).
              All academic degrees and diplomas conferred are anchored to cryptographic ledgers for absolute fraud prevention.
            </p>
          </div>
        </div>

        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.08)",
          paddingTop: "1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          fontSize: "0.75rem",
          color: "#64748b"
        }}>
          <div>
            &copy; 2026 Academic Document Verification System. All rights reserved.
          </div>
          <div style={{ display: "flex", gap: "1.5rem" }}>
            <span>Real Hardhat Network</span>
            <span>Zero Mock Blockchain</span>
            <span>Immutable Ledger</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
