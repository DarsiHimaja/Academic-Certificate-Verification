import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getCertificatesApi,
  revokeCertificateApi,
  getBlockchainStatusApi
} from "../services/api";
import BlockchainBadge from "../components/BlockchainBadge";
import {
  FileText,
  FileCheck,
  FileX,
  FilePlus,
  Search,
  Download,
  QrCode,
  AlertTriangle,
  Blocks,
  Eye,
  CheckCircle2,
  XCircle,
  Copy,
  Check
} from "lucide-react";

const IssuerDashboard = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revokeModalCert, setRevokeModalCert] = useState(null);
  const [revoking, setRevoking] = useState(false);
  const [revokeSuccessMessage, setRevokeSuccessMessage] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const res = await getCertificatesApi();
      setCertificates(res.data.certificates || []);
    } catch (err) {
      setError("Failed to load certificates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const totalCerts = certificates.length;
  const activeCerts = certificates.filter((c) => c.status === "ACTIVE").length;
  const revokedCerts = certificates.filter((c) => c.status === "REVOKED").length;

  const handleRevokeConfirm = async () => {
    if (!revokeModalCert) return;
    setRevoking(true);
    setRevokeSuccessMessage("");

    try {
      const res = await revokeCertificateApi(revokeModalCert.certificateId);
      setRevokeSuccessMessage(res.data.message);
      setRevokeModalCert(null);
      await fetchCertificates();
    } catch (err) {
      alert(err.response?.data?.message || "Revocation failed on blockchain");
    } finally {
      setRevoking(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  return (
    <div className="container" style={{ paddingTop: "2.5rem", paddingBottom: "3rem" }}>
      {/* Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem",
        marginBottom: "2rem"
      }}>
        <div>
          <h1 style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.9rem",
            fontWeight: 800,
            color: "var(--primary)"
          }}>
            Issuer Control Dashboard
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Prasad V. Potluri Siddhartha Institute of Technology &middot; Issuing Authority
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/issuer/create-certificate" className="btn btn-gold">
            <FilePlus size={18} />
            Create Certificate
          </Link>
          <Link to="/issuer/certificates" className="btn btn-outline">
            View All Records
          </Link>
        </div>
      </div>

      {/* Revocation Success Toast */}
      {revokeSuccessMessage && (
        <div style={{
          padding: "1rem",
          backgroundColor: "#fffbeb",
          border: "1px solid #f59e0b",
          borderRadius: "var(--radius-md)",
          color: "#92400e",
          marginBottom: "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          fontWeight: 600
        }}>
          <CheckCircle2 size={20} color="#f59e0b" />
          {revokeSuccessMessage}
        </div>
      )}

      {/* Stats Cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "1.25rem",
        marginBottom: "2rem"
      }}>
        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: "#eff6ff",
            color: "var(--primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>
              Total Certificates
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--primary)" }}>
              {totalCerts}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: "#ecfdf5",
            color: "#10b981",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <FileCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>
              Active Certificates
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#10b981" }}>
              {activeCerts}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: "#fef2f2",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <FileX size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>
              Revoked Certificates
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#ef4444" }}>
              {revokedCerts}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: "#f8fafc",
            color: "var(--accent-gold)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <Blocks size={24} />
          </div>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>
              Ledger State
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--primary)" }}>
              Hardhat Local Node
            </div>
          </div>
        </div>
      </div>

      {/* Live Blockchain Node Details */}
      <div style={{ marginBottom: "2rem" }}>
        <BlockchainBadge />
      </div>

      {/* Recent Certificates Table */}
      <div className="card">
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
          gap: "0.5rem"
        }}>
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)" }}>
            Recently Registered Academic Credentials
          </h2>
          <Link to="/issuer/certificates" className="btn btn-outline btn-sm">
            View All ({totalCerts})
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
            Loading ledger records...
          </div>
        ) : certificates.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            No certificates created yet. Click "Create Certificate" to register one on the blockchain.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Issue Date</th>
                  <th>Status</th>
                  <th>Blockchain Tx</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {certificates.slice(0, 8).map((cert) => (
                  <tr key={cert._id}>
                    <td>
                      <span className="font-mono" style={{ fontWeight: 700, color: "var(--primary)" }}>
                        {cert.certificateId}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{cert.studentName}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>ID: {cert.studentId}</div>
                    </td>
                    <td style={{ maxWidth: "220px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {cert.course}
                    </td>
                    <td>{cert.issueDate}</td>
                    <td>
                      <span className={`badge ${cert.status === "ACTIVE" ? "badge-valid" : "badge-revoked"}`}>
                        {cert.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                        <span className="font-mono text-muted" style={{ fontSize: "0.75rem" }}>
                          {cert.blockchainTransactionHash ? `${cert.blockchainTransactionHash.substring(0, 10)}...` : "Confirmed"}
                        </span>
                        {cert.blockchainTransactionHash && (
                          <button
                            onClick={() => copyToClipboard(cert.blockchainTransactionHash, cert._id)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: "0.15rem 0.35rem" }}
                            title="Copy Tx Hash"
                          >
                            {copiedId === cert._id ? <Check size={10} color="#10b981" /> : <Copy size={10} />}
                          </button>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                        <Link
                          to={`/issuer/certificates/${cert.certificateId}`}
                          className="btn btn-outline btn-sm"
                          title="View Details"
                        >
                          <Eye size={14} />
                        </Link>
                        <a
                          href={cert.pdfDownloadUrl}
                          className="btn btn-outline btn-sm"
                          title="Download PDF"
                          download
                        >
                          <Download size={14} />
                        </a>
                        <Link
                          to={`/verify/${cert.certificateId}`}
                          className="btn btn-outline btn-sm"
                          title="Verify On-Chain"
                        >
                          <Search size={14} />
                        </Link>
                        {cert.status === "ACTIVE" && (
                          <button
                            onClick={() => setRevokeModalCert(cert)}
                            className="btn btn-danger btn-sm"
                            title="Revoke Certificate"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Revocation Confirmation Modal */}
      {revokeModalCert && (
        <div style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.6)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem"
        }}>
          <div className="card" style={{ maxWidth: "480px", width: "100%", backgroundColor: "#ffffff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <div style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                backgroundColor: "#fef2f2",
                color: "#ef4444",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <AlertTriangle size={24} />
              </div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#991b1b" }}>
                Confirm Certificate Revocation
              </h3>
            </div>

            <p style={{ fontSize: "0.9rem", color: "var(--text-main)", marginBottom: "1rem" }}>
              Are you sure you want to permanently revoke certificate <strong>{revokeModalCert.certificateId}</strong> issued to <strong>{revokeModalCert.studentName}</strong>?
            </p>

            <div style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "var(--radius-md)",
              padding: "0.75rem",
              fontSize: "0.8rem",
              color: "#991b1b",
              marginBottom: "1.25rem"
            }}>
              <strong>Notice:</strong> This action executes a REAL transaction on the Ethereum blockchain.
              The certificate status on-chain will permanently become <strong>REVOKED</strong>.
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
              <button
                type="button"
                onClick={() => setRevokeModalCert(null)}
                className="btn btn-outline"
                disabled={revoking}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRevokeConfirm}
                className="btn btn-danger"
                disabled={revoking}
              >
                {revoking ? "Broadcasting Tx..." : "Confirm & Broadcast Revocation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssuerDashboard;
