import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  verifyByIdOrQrApi,
  verifyPdfApi,
  verifyCombinedApi
} from "../services/api";
import VerificationResult from "../components/VerificationResult";
import QrScannerModal from "../components/QrScannerModal";
import BlockchainBadge from "../components/BlockchainBadge";
import {
  Search,
  Upload,
  QrCode,
  ShieldCheck,
  FileText,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  FileCheck2
} from "lucide-react";

const VerifyPage = () => {
  const { certificateId: routeCertId } = useParams();
  const navigate = useNavigate();

  // Inputs
  const [certIdInput, setCertIdInput] = useState(routeCertId || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verificationResult, setVerificationResult] = useState(null);
  const [activeMethod, setActiveMethod] = useState("all"); // 'id', 'pdf', 'qr-pdf'

  // If URL has certificateId on load, automatically verify
  useEffect(() => {
    if (routeCertId) {
      setCertIdInput(routeCertId);
      performIdVerification(routeCertId);
    }
  }, [routeCertId]);

  const performIdVerification = async (idToVerify) => {
    const id = (idToVerify || certIdInput).trim().toUpperCase();
    if (!id) {
      setError("Please enter a Certificate ID or scan a QR code.");
      return;
    }

    setError("");
    setLoading(true);
    setVerificationResult(null);

    try {
      const res = await verifyByIdOrQrApi(id);
      setVerificationResult(res.data);
    } catch (err) {
      if (err.response && err.response.data) {
        setVerificationResult(err.response.data);
      } else {
        setError(err.message || "Failed to reach verification service.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (file) => {
    setSelectedFile(file);
    if (file) {
      // Auto-detect ID from filename if user hasn't typed one
      const filename = file.name.replace(/\.[^/.]+$/, "");
      const match = filename.match(/(PVPSIT-[A-Z0-9-]+|PVPST-[A-Z0-9-]+)/i);
      if (match && !certIdInput) {
        setCertIdInput(match[1].toUpperCase());
      }
    }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    setError("");

    const id = certIdInput.trim().toUpperCase();

    // If PDF is selected, perform Method 2 or Method 3 (PDF Hash comparison)
    if (selectedFile) {
      setLoading(true);
      setVerificationResult(null);

      try {
        const res = await verifyPdfApi(id, selectedFile);
        setVerificationResult(res.data);
        if (res.data.certificateId && !certIdInput) {
          setCertIdInput(res.data.certificateId);
        }
      } catch (err) {
        if (err.response && err.response.data) {
          setVerificationResult(err.response.data);
        } else {
          setError(err.message || "PDF verification request failed.");
        }
      } finally {
        setLoading(false);
      }
    } else {
      if (!id) {
        setError("Please enter a Certificate ID, upload a PDF, or scan a QR code.");
        return;
      }
      // Method 1: ID / QR direct blockchain lookup
      await performIdVerification(id);
    }
  };

  const handleQrScanSuccess = (scannedId) => {
    setCertIdInput(scannedId);
    // If a PDF is already uploaded, verifyCombined immediately!
    if (selectedFile) {
      setLoading(true);
      verifyPdfApi(scannedId, selectedFile)
        .then((res) => setVerificationResult(res.data))
        .catch((err) => {
          if (err.response?.data) setVerificationResult(err.response.data);
          else setError(err.message);
        })
        .finally(() => setLoading(false));
    } else {
      // Otherwise verify by ID/QR directly
      performIdVerification(scannedId);
    }
  };

  const resetForm = () => {
    setCertIdInput("");
    setSelectedFile(null);
    setVerificationResult(null);
    setError("");
    if (routeCertId) navigate("/verify");
  };

  return (
    <div className="container" style={{ maxWidth: "860px", paddingTop: "2.5rem", paddingBottom: "3rem" }}>
      {/* Page Title */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "0.3rem 0.8rem",
          borderRadius: "9999px",
          backgroundColor: "rgba(15, 43, 72, 0.08)",
          color: "var(--primary)",
          fontSize: "0.78rem",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: "0.75rem"
        }}>
          <ShieldCheck size={16} />
          Public Attestation Portal
        </div>

        <h1 style={{
          fontFamily: "var(--font-serif)",
          fontSize: "2.1rem",
          fontWeight: 800,
          color: "var(--primary)",
          marginBottom: "0.5rem"
        }}>
          VERIFY ACADEMIC CERTIFICATE
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", maxWidth: "600px", margin: "0 auto" }}>
          Verify document integrity against the Ethereum smart contract ledger using Certificate ID,
          direct PDF upload, or QR code scanner.
        </p>
      </div>

      {/* Main Verification Card */}
      <div className="card" style={{ boxShadow: "var(--shadow-md)", marginBottom: "2rem" }}>
        <form onSubmit={handleVerify}>
          {/* Certificate ID input with QR Scan button */}
          <div className="form-group">
            <label className="form-label" style={{ display: "flex", justifyContent: "space-between" }}>
              <span>[ Certificate ID ]</span>
              <span style={{ fontWeight: 400, color: "var(--text-muted)", fontSize: "0.8rem" }}>
                e.g. PVPSIT-CSE-2026-001
              </span>
            </label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="text"
                className="form-input font-mono"
                placeholder="Enter Certificate ID (e.g. PVPSIT-CSE-2026-001)"
                value={certIdInput}
                onChange={(e) => setCertIdInput(e.target.value)}
                style={{ textTransform: "uppercase", fontWeight: 600 }}
              />
              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="btn btn-outline"
                style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
                title="Scan QR Code"
              >
                <QrCode size={18} color="var(--primary)" />
                <span>Scan QR</span>
              </button>
            </div>
          </div>

          {/* PDF Upload Area */}
          <div className="form-group">
            <label className="form-label">
              <span>[ Upload PDF (Optional for Cryptographic Byte Check) ]</span>
            </label>
            <div style={{
              border: selectedFile ? "2px solid #10b981" : "2px dashed var(--border)",
              borderRadius: "var(--radius-md)",
              padding: "1.25rem",
              textAlign: "center",
              backgroundColor: selectedFile ? "#f0fdf4" : "#f8fafc",
              transition: "all 0.2s"
            }}>
              {selectedFile ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem" }}>
                  <FileCheck2 size={24} color="#10b981" />
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 600, color: "#166534", fontSize: "0.9rem" }}>
                      {selectedFile.name}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#15803d" }}>
                      {(selectedFile.size / 1024).toFixed(1)} KB &middot; Ready for SHA-256 byte hashing
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="btn btn-outline btn-sm"
                    style={{ marginLeft: "1rem", padding: "0.2rem 0.5rem", fontSize: "0.75rem" }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <Upload size={28} color="var(--text-muted)" style={{ margin: "0 auto 0.5rem" }} />
                  <div style={{ fontSize: "0.85rem", color: "var(--text-main)", fontWeight: 500, marginBottom: "0.25rem" }}>
                    Drag & drop academic certificate PDF here, or browse
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                    Calculates exact SHA-256 hash to detect any modifications or CGPA forgery
                  </div>
                  <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
                    Browse PDF File
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => handleFileChange(e.target.files[0] || null)}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div style={{
              padding: "0.75rem",
              backgroundColor: "var(--status-tampered-bg)",
              border: "1px solid var(--status-tampered-border)",
              borderRadius: "var(--radius-md)",
              color: "var(--status-tampered-text)",
              fontSize: "0.85rem",
              marginBottom: "1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {/* Action Button Row */}
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ flex: 1, backgroundColor: "var(--primary)" }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Querying Blockchain Ledger...
                </>
              ) : (
                <>
                  <ShieldCheck size={20} />
                  VERIFY CERTIFICATE
                </>
              )}
            </button>

            {(certIdInput || selectedFile || verificationResult) && (
              <button
                type="button"
                onClick={resetForm}
                className="btn btn-outline btn-lg"
                title="Reset verification form"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Verification Result Section */}
      {verificationResult && (
        <VerificationResult
          result={verificationResult}
          methodUsed={selectedFile ? "pdf" : "id"}
        />
      )}

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onScanSuccess={handleQrScanSuccess}
      />
    </div>
  );
};

export default VerifyPage;
