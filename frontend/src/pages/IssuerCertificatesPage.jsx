import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getCertificatesApi, revokeCertificateApi } from "../services/api";
import {
  Search,
  Download,
  Eye,
  AlertTriangle,
  FilePlus,
  RefreshCw,
  Copy,
  Check,
  CheckCircle2,
  Filter
} from "lucide-react";

const IssuerCertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [revokeModalCert, setRevokeModalCert] = useState(null);
  const [revoking, setRevoking] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await getCertificatesApi(params);
      setCertificates(res.data.certificates || []);
    } catch (err) {
      console.error("Failed to load certificates:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchCertificates();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter]);

  const handleRevokeConfirm = async () => {
    if (!revokeModalCert) return;
    setRevoking(true);
    try {
      const res = await revokeCertificateApi(revokeModalCert.certificateId);
      setToastMessage(res.data.message);
      setRevokeModalCert(null);
      await fetchCertificates();
    } catch (err) {
      alert(err.response?.data?.message || "Revocation failed");
    } finally {
      setRevoking(false);
    }
  };

  const copyText = (text, id) => {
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
        marginBottom: "1.75rem"
      }}>
        <div>
          <h1 style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.8rem",
            fontWeight: 800,
            color: "var(--primary)"
          }}>
            All Academic Certificates
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Complete ledger of registered credentials stored in MongoDB and verified on Ethereum
          </p>
        </div>

        <Link to="/issuer/create-certificate" className="btn btn-gold">
          <FilePlus size={18} />
          Create New Certificate
        </Link>
      </div>

      {toastMessage && (
        <div style={{
          padding: "0.85rem 1rem",
          backgroundColor: "#fffbeb",
          border: "1px solid #f59e0b",
          borderRadius: "var(--radius-md)",
          color: "#92400e",
          marginBottom: "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem"
        }}>
          <CheckCircle2 size={18} color="#f59e0b" />
          {toastMessage}
        </div>
      )}

      {/* Filter / Search Bar */}
      <div className="card" style={{ marginBottom: "1.5rem", padding: "1rem" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: "240px", position: "relative" }}>
            <Search size={18} color="var(--text-muted)" style={{ position: "absolute", left: "10px", top: "11px" }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search by Certificate ID, Student Name, Roll No, or Course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "2.25rem" }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Filter size={16} color="var(--text-muted)" />
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: "auto" }}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="REVOKED">Revoked Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: "0 auto 0.5rem" }} />
            <div>Searching ledger records...</div>
          </div>
        ) : certificates.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            No certificates match your search query.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student</th>
                  <th>Course / Program</th>
                  <th>Issue Date</th>
                  <th>Status</th>
                  <th>Blockchain Tx Hash</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((cert) => (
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
                    <td style={{ maxWidth: "240px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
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
                            onClick={() => copyText(cert.blockchainTransactionHash, cert._id)}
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
                      <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                        <Link
                          to={`/issuer/certificates/${cert.certificateId}`}
                          className="btn btn-outline btn-sm"
                          title="Details"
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
                          title="Public Verify"
                        >
                          <Search size={14} />
                        </Link>
                        {cert.status === "ACTIVE" && (
                          <button
                            onClick={() => setRevokeModalCert(cert)}
                            className="btn btn-danger btn-sm"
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
                Revoke Certificate on Blockchain
              </h3>
            </div>

            <p style={{ fontSize: "0.9rem", color: "var(--text-main)", marginBottom: "1rem" }}>
              Are you sure you want to revoke <strong>{revokeModalCert.certificateId}</strong> issued to <strong>{revokeModalCert.studentName}</strong>?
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
              <strong>Warning:</strong> A real Hardhat blockchain transaction will be broadcasted to change status to REVOKED.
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
                {revoking ? "Revoking On-Chain..." : "Confirm Revocation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssuerCertificatesPage;
