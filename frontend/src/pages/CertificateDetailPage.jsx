import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getCertificateByIdApi, revokeCertificateApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { QRCodeSVG } from "qrcode.react";
import {
  FileText,
  Download,
  Search,
  ArrowLeft,
  Blocks,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  Calendar,
  Building,
  User,
  ShieldCheck
} from "lucide-react";

const CertificateDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isIssuer } = useAuth();

  const [cert, setCert] = useState(null);
  const [onChainData, setOnChainData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState("");
  const [revoking, setRevoking] = useState(false);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await getCertificateByIdApi(id);
      setCert(res.data.certificate);
      setOnChainData(res.data.onChainData);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load certificate record");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const copyText = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const handleRevoke = async () => {
    if (!window.confirm(`Are you sure you want to revoke certificate ${cert.certificateId}? This creates an irreversible blockchain transaction.`)) {
      return;
    }

    setRevoking(true);
    try {
      await revokeCertificateApi(cert.certificateId);
      alert(`Certificate ${cert.certificateId} has been revoked on the blockchain.`);
      await fetchDetails();
    } catch (err) {
      alert(err.response?.data?.message || "Revocation failed");
    } finally {
      setRevoking(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center", color: "var(--text-muted)" }}>
        Loading certificate ledger data...
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="container" style={{ padding: "3rem 0", maxWidth: "600px" }}>
        <div className="card" style={{ textAlign: "center" }}>
          <h2 style={{ color: "#ef4444", marginBottom: "0.5rem" }}>Certificate Not Found</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>{error}</p>
          <button onClick={() => navigate(-1)} className="btn btn-outline">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isRevoked = cert.status === "REVOKED";

  return (
    <div className="container" style={{ maxWidth: "860px", paddingTop: "2.5rem", paddingBottom: "3.5rem" }}>
      {/* Back link */}
      <button
        onClick={() => navigate(-1)}
        className="btn btn-outline btn-sm"
        style={{ marginBottom: "1.5rem" }}
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Main Details Card */}
      <div className="card" style={{
        borderTop: `4px solid ${isRevoked ? "var(--status-revoked-border)" : "var(--status-valid-border)"}`,
        boxShadow: "var(--shadow-lg)"
      }}>
        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "1rem",
          borderBottom: "1px solid var(--border)",
          paddingBottom: "1.25rem",
          marginBottom: "1.5rem"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.25rem" }}>
              <span className={`badge ${isRevoked ? "badge-revoked" : "badge-valid"}`}>
                {cert.status}
              </span>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Registered: {new Date(cert.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h1 style={{
              fontFamily: "var(--font-serif)",
              fontSize: "1.6rem",
              fontWeight: 800,
              color: "var(--primary)"
            }}>
              {cert.certificateId}
            </h1>
            <p style={{ color: "var(--accent-gold)", fontWeight: 600, fontSize: "0.95rem" }}>
              {cert.certificateType}
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <a href={cert.pdfDownloadUrl} className="btn btn-primary" download>
              <Download size={16} />
              Download PDF
            </a>
            <Link to={`/verify/${cert.certificateId}`} className="btn btn-gold">
              <Search size={16} />
              Verify Publicly
            </Link>
          </div>
        </div>

        {/* Content Layout: Details + QR Code */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 220px",
          gap: "2rem",
          alignItems: "start",
          marginBottom: "2rem"
        }}>
          {/* Left: Credential Data */}
          <div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1.25rem",
              fontSize: "0.9rem"
            }}>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  STUDENT NAME
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--primary)" }}>{cert.studentName}</strong>
              </div>

              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  STUDENT ID / ROLL NO
                </span>
                <strong>{cert.studentId}</strong>
              </div>

              <div style={{ gridColumn: "span 2" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  PROGRAM / COURSE
                </span>
                <strong>{cert.course}</strong>
              </div>

              <div style={{ gridColumn: "span 2" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  ISSUING INSTITUTION
                </span>
                <strong>{cert.institution}</strong>
              </div>

              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  CONFERRAL / ISSUE DATE
                </span>
                <strong>{cert.issueDate}</strong>
              </div>
            </div>
          </div>

          {/* Right: QR Code Visual */}
          <div style={{
            textAlign: "center",
            padding: "1rem",
            backgroundColor: "#f8fafc",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border)"
          }}>
            <div style={{
              backgroundColor: "#ffffff",
              padding: "0.5rem",
              borderRadius: "var(--radius-sm)",
              display: "inline-block",
              border: "1px solid var(--border)",
              marginBottom: "0.5rem"
            }}>
              <QRCodeSVG
                value={cert.verificationUrl}
                size={140}
                level="H"
                includeMargin={true}
              />
            </div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--primary)" }}>
              SCAN TO VERIFY
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", wordBreak: "break-all" }}>
              {cert.certificateId}
            </div>
          </div>
        </div>

        {/* Blockchain Cryptographic Ledger Card */}
        <div style={{
          backgroundColor: "#f8fafc",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--border)",
          padding: "1.25rem",
          marginBottom: "1.5rem"
        }}>
          <h3 style={{
            fontSize: "0.85rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "var(--primary)",
            marginBottom: "1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem"
          }}>
            <Blocks size={16} />
            Cryptographic Integrity Proofs
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", fontSize: "0.85rem" }}>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                DOCUMENT SHA-256 HASH (EXACT PDF BYTE STREAM)
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                <span className="font-mono hash-pill" style={{ backgroundColor: "#ffffff" }}>
                  {cert.documentHash}
                </span>
                <button
                  onClick={() => copyText(cert.documentHash, "hash")}
                  className="btn btn-outline btn-sm"
                  style={{ padding: "0.2rem 0.4rem" }}
                >
                  {copiedField === "hash" ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                </button>
              </div>
            </div>

            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                ETHEREUM SMART CONTRACT ADDRESS
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                <span className="font-mono hash-pill" style={{ backgroundColor: "#ffffff" }}>
                  {cert.contractAddress}
                </span>
                <button
                  onClick={() => copyText(cert.contractAddress, "contract")}
                  className="btn btn-outline btn-sm"
                  style={{ padding: "0.2rem 0.4rem" }}
                >
                  {copiedField === "contract" ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                </button>
              </div>
            </div>

            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                BLOCKCHAIN TRANSACTION HASH
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                <span className="font-mono hash-pill" style={{ backgroundColor: "#ffffff" }}>
                  {cert.blockchainTransactionHash}
                </span>
                <button
                  onClick={() => copyText(cert.blockchainTransactionHash, "tx")}
                  className="btn btn-outline btn-sm"
                  style={{ padding: "0.2rem 0.4rem" }}
                >
                  {copiedField === "tx" ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                </button>
              </div>
            </div>

            {cert.revocationTxHash && (
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  ON-CHAIN REVOCATION TRANSACTION HASH
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                  <span className="font-mono hash-pill" style={{ backgroundColor: "#fff1f2", color: "#e11d48" }}>
                    {cert.revocationTxHash}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Issuer Revoke Action */}
        {isIssuer && !isRevoked && (
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            borderTop: "1px solid var(--border)",
            paddingTop: "1.25rem"
          }}>
            <button
              onClick={handleRevoke}
              className="btn btn-danger"
              disabled={revoking}
            >
              <AlertTriangle size={16} />
              {revoking ? "Revoking On-Chain..." : "Revoke This Certificate On-Chain"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificateDetailPage;
