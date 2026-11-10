import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Search,
  Lock,
  QrCode,
  FileCheck,
  Cpu,
  ArrowRight,
  Database,
  CheckCircle,
  GraduationCap
} from "lucide-react";
import BlockchainBadge from "../components/BlockchainBadge";

const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: "linear-gradient(180deg, var(--primary-dark) 0%, var(--primary) 100%)",
        color: "#ffffff",
        padding: "4.5rem 0 3.5rem",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        position: "relative",
      }}>
        <div className="container" style={{ textAlign: "center", maxWidth: "920px" }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            backgroundColor: "rgba(197, 155, 39, 0.15)",
            border: "1px solid var(--accent-gold)",
            padding: "0.35rem 0.9rem",
            borderRadius: "9999px",
            color: "var(--accent-gold-light)",
            fontSize: "0.8rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: "1.5rem"
          }}>
            <ShieldCheck size={16} />
            Cryptographically Anchored Academic Credentials
          </div>

          <h1 style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(2rem, 4vw, 3.2rem)",
            fontWeight: 800,
            lineHeight: "1.2",
            marginBottom: "1.25rem",
            color: "#ffffff"
          }}>
            Blockchain-Based Academic Certificate Verification
          </h1>

          <p style={{
            fontSize: "1.15rem",
            color: "#cbd5e1",
            maxWidth: "780px",
            margin: "0 auto 2.5rem",
            lineHeight: "1.6"
          }}>
            Detect academic document tampering and verify certificates using{" "}
            <strong style={{ color: "var(--accent-gold-light)" }}>SHA-256 cryptographic hashing</strong> and{" "}
            <strong style={{ color: "#38bdf8" }}>Ethereum smart contract technology</strong>.
          </p>

          {/* Action Buttons */}
          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "2.5rem"
          }}>
            <Link to="/verify" className="btn btn-gold btn-lg">
              <Search size={19} />
              Verify Certificate
            </Link>
            <Link to="/login?role=ISSUER" className="btn btn-primary btn-lg" style={{ backgroundColor: "#1e3e62", borderColor: "#33557e" }}>
              <Lock size={19} />
              Issuer Login
            </Link>
            <Link to="/login?role=STUDENT" className="btn btn-outline btn-lg" style={{ color: "#ffffff", borderColor: "rgba(255,255,255,0.3)" }}>
              <GraduationCap size={19} />
              Student Login
            </Link>
          </div>

          {/* Quick status pill */}
          <div style={{ display: "inline-block" }}>
            <BlockchainBadge compact={true} />
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section style={{ padding: "3.5rem 0", backgroundColor: "#ffffff" }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <h2 style={{
              fontFamily: "var(--font-serif)",
              fontSize: "1.8rem",
              fontWeight: 700,
              color: "var(--primary)",
              marginBottom: "0.5rem"
            }}>
              Decentralized Cryptographic Workflow
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
              How academic documents achieve permanent, tamper-evident authenticity
            </p>
          </div>

          {/* Flow Cards */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.25rem",
            alignItems: "stretch"
          }}>
            {/* Step 1 */}
            <div className="card" style={{ textAlign: "center", padding: "1.5rem 1rem" }}>
              <div style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                backgroundColor: "#eff6ff",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem"
              }}>
                <FileCheck size={24} />
              </div>
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.4rem" }}>
                1. Certificate
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Issuer generates official academic certificate PDF containing student & degree credentials.
              </p>
            </div>

            {/* Step 2 */}
            <div className="card" style={{ textAlign: "center", padding: "1.5rem 1rem" }}>
              <div style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                backgroundColor: "#fef3c7",
                color: "#b45309",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem"
              }}>
                <Cpu size={24} />
              </div>
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.4rem" }}>
                2. SHA-256
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Cryptographic 256-bit hash fingerprint is calculated from the final PDF byte stream.
              </p>
            </div>

            {/* Step 3 */}
            <div className="card" style={{ textAlign: "center", padding: "1.5rem 1rem" }}>
              <div style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                backgroundColor: "#ecfdf5",
                color: "#047857",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem"
              }}>
                <Database size={24} />
              </div>
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.4rem" }}>
                3. Blockchain
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Smart contract executes transaction immutably registering the hash & issuer address.
              </p>
            </div>

            {/* Step 4 */}
            <div className="card" style={{ textAlign: "center", padding: "1.5rem 1rem" }}>
              <div style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                backgroundColor: "#f5f3ff",
                color: "#6d28d9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem"
              }}>
                <QrCode size={24} />
              </div>
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.4rem" }}>
                4. QR Code
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Unique verification URL and barcode are stamped onto the final student credential.
              </p>
            </div>

            {/* Step 5 */}
            <div className="card" style={{ textAlign: "center", padding: "1.5rem 1rem" }}>
              <div style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                backgroundColor: "#ecfeff",
                color: "#0e7490",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem"
              }}>
                <ShieldCheck size={24} />
              </div>
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.4rem" }}>
                5. Verification
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Any employer or verifier instantly proves validity by scanning QR or uploading the PDF.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Blockchain Real-time Ledger Section */}
      <section style={{ padding: "3rem 0", backgroundColor: "#f8fafc" }}>
        <div className="container">
          <div style={{ marginBottom: "1.5rem" }}>
            <h3 style={{
              fontSize: "1.3rem",
              fontWeight: 700,
              color: "var(--primary)",
              marginBottom: "0.25rem"
            }}>
              Live Blockchain Network Node
            </h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Direct on-chain status connected to the local Hardhat Ethereum-compatible node
            </p>
          </div>

          <BlockchainBadge />
        </div>
      </section>

      {/* Demo Scenario Test Drive Section */}
      <section style={{ padding: "3rem 0", backgroundColor: "#ffffff", borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 2rem" }}>
            <h3 style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--primary)" }}>
              Test Drive Registered Demo Certificates
            </h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Quickly test verification with demo certificates registered directly onto the smart contract:
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem"
          }}>
            <div className="card">
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>
                PVPSIT-CSE-2026-001
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                Student: Aarav Sharma &middot; B.Tech CSE
              </div>
              <Link to="/verify/PVPSIT-CSE-2026-001" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
                Verify On-Chain Record <ArrowRight size={14} />
              </Link>
            </div>

            <div className="card">
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>
                PVPSIT-CSE-2026-002
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                Student: Priya Patel &middot; B.Tech IT
              </div>
              <Link to="/verify/PVPSIT-CSE-2026-002" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
                Verify On-Chain Record <ArrowRight size={14} />
              </Link>
            </div>

            <div className="card">
              <div style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>
                PVPSIT-CSE-2026-003
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                Student: Rohan Verma &middot; M.Tech AI & DS
              </div>
              <Link to="/verify/PVPSIT-CSE-2026-003" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
                Verify On-Chain Record <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
