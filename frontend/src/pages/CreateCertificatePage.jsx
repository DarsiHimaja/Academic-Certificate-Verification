import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createCertificateApi } from "../services/api";
import {
  FilePlus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Download,
  Search,
  ArrowLeft,
  Blocks,
  RefreshCw,
  QrCode
} from "lucide-react";

const CreateCertificatePage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    certificateId: "",
    studentName: "",
    studentId: "",
    course: "Bachelor of Technology in Computer Science & Engineering",
    institution: "Prasad V. Potluri Siddhartha Institute of Technology",
    certificateType: "Bachelor of Technology Degree",
    issueDate: new Date().toISOString().split("T")[0],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successResult, setSuccessResult] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePreFill = (type) => {
    if (type === "CSE") {
      setFormData({
        certificateId: `PVPSIT-CSE-2026-${Math.floor(100 + Math.random() * 900)}`,
        studentName: "Aditya Varma",
        studentId: "22501A0588",
        course: "Bachelor of Technology in Computer Science & Engineering",
        institution: "Prasad V. Potluri Siddhartha Institute of Technology",
        certificateType: "Bachelor of Technology Degree",
        issueDate: "2026-06-15",
      });
    } else if (type === "AIML") {
      setFormData({
        certificateId: `PVPSIT-AIML-2026-${Math.floor(100 + Math.random() * 900)}`,
        studentName: "Ananya Deshmukh",
        studentId: "22501A4201",
        course: "Bachelor of Technology in Artificial Intelligence & Machine Learning",
        institution: "Prasad V. Potluri Siddhartha Institute of Technology",
        certificateType: "Bachelor of Technology Degree",
        issueDate: "2026-06-15",
      });
    }
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setSuccessResult(null);

    try {
      const res = await createCertificateApi(formData);
      setSuccessResult(res.data);
    } catch (err) {
      console.error("Create certificate failed:", err);
      setError(
        err.response?.data?.message ||
        "Failed to generate and register certificate on blockchain."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "760px", paddingTop: "2.5rem", paddingBottom: "3rem" }}>
      {/* Back button */}
      <Link
        to="/issuer/dashboard"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
          color: "var(--text-muted)",
          fontSize: "0.85rem",
          marginBottom: "1.25rem",
        }}
      >
        <ArrowLeft size={16} />
        Back to Issuer Dashboard
      </Link>

      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{
          fontFamily: "var(--font-serif)",
          fontSize: "1.8rem",
          fontWeight: 800,
          color: "var(--primary)",
          marginBottom: "0.25rem"
        }}>
          Create & Register Academic Certificate
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Generates authentic PDF with dynamic QR code and records its cryptographic SHA-256 fingerprint on Ethereum blockchain.
        </p>
      </div>

      {/* Success banner if created */}
      {successResult && (
        <div className="card" style={{
          border: "2px solid #10b981",
          backgroundColor: "#f0fdf4",
          padding: "1.5rem",
          marginBottom: "2rem"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <div style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              backgroundColor: "#10b981",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#166534" }}>
                Certificate Successfully Registered On-Chain!
              </h3>
              <p style={{ fontSize: "0.8rem", color: "#15803d" }}>
                Ethereum smart contract confirmed transaction in block #{successResult.blockchain?.blockNumber}
              </p>
            </div>
          </div>

          <div style={{
            backgroundColor: "#ffffff",
            borderRadius: "var(--radius-md)",
            border: "1px solid #bbf7d0",
            padding: "1rem",
            marginBottom: "1.25rem",
            fontSize: "0.85rem"
          }}>
            <div style={{ marginBottom: "0.5rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>CERTIFICATE ID</span>
              <strong className="font-mono" style={{ fontSize: "1rem", color: "var(--primary)" }}>
                {successResult.certificate?.certificateId}
              </strong>
            </div>

            <div style={{ marginBottom: "0.5rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>DOCUMENT SHA-256</span>
              <span className="font-mono hash-pill" style={{ fontSize: "0.75rem" }}>
                {successResult.blockchain?.documentHash}
              </span>
            </div>

            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>TRANSACTION HASH</span>
              <span className="font-mono hash-pill" style={{ fontSize: "0.75rem" }}>
                {successResult.blockchain?.transactionHash}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <a
              href={successResult.certificate?.pdfDownloadUrl}
              className="btn btn-primary"
              download
            >
              <Download size={16} />
              Download Generated PDF
            </a>
            <Link
              to={`/verify/${successResult.certificate?.certificateId}`}
              className="btn btn-outline"
            >
              <Search size={16} />
              Verify on Blockchain
            </Link>
            <button
              onClick={() => setSuccessResult(null)}
              className="btn btn-outline"
            >
              Create Another
            </button>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="card" style={{ boxShadow: "var(--shadow-md)" }}>
        {/* Sample Autofill options */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid var(--border)",
          paddingBottom: "1rem",
          marginBottom: "1.5rem"
        }}>
          <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)" }}>
            Quick Sample Fill:
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={() => handlePreFill("CSE")}
              className="btn btn-outline btn-sm"
            >
              Sample B.Tech CSE
            </button>
            <button
              type="button"
              onClick={() => handlePreFill("AIML")}
              className="btn btn-outline btn-sm"
            >
              Sample B.Tech AIML
            </button>
          </div>
        </div>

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

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Certificate Identifier (Optional - Auto-generated if left blank)
            </label>
            <input
              type="text"
              name="certificateId"
              className="form-input font-mono"
              placeholder="e.g. PVPSIT-CSE-2026-004"
              value={formData.certificateId}
              onChange={handleChange}
              style={{ textTransform: "uppercase" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Student Full Name *</label>
              <input
                type="text"
                name="studentName"
                className="form-input"
                required
                placeholder="e.g. Rahul Varma"
                value={formData.studentName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Student Roll / ID Number *</label>
              <input
                type="text"
                name="studentId"
                className="form-input"
                required
                placeholder="e.g. 22501A0510"
                value={formData.studentId}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Course / Degree Program *</label>
            <input
              type="text"
              name="course"
              className="form-input"
              required
              placeholder="e.g. Bachelor of Technology in Computer Science & Engineering"
              value={formData.course}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Issuing Academic Institution *</label>
            <input
              type="text"
              name="institution"
              className="form-input"
              required
              value={formData.institution}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Certificate Type *</label>
              <select
                name="certificateType"
                className="form-select"
                required
                value={formData.certificateType}
                onChange={handleChange}
              >
                <option value="Bachelor of Technology Degree">Bachelor of Technology Degree</option>
                <option value="Master of Technology Degree">Master of Technology Degree</option>
                <option value="Diploma in Engineering">Diploma in Engineering</option>
                <option value="Certificate of Academic Excellence">Certificate of Academic Excellence</option>
                <option value="Provisional Degree Certificate">Provisional Degree Certificate</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Issue Date *</label>
              <input
                type="date"
                name="issueDate"
                className="form-input"
                required
                value={formData.issueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{
            backgroundColor: "#f8fafc",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "0.85rem",
            fontSize: "0.8rem",
            color: "var(--text-muted)",
            marginBottom: "1.5rem"
          }}>
            <strong style={{ color: "var(--primary)" }}>Automated Process:</strong> A high-resolution PDF certificate will be dynamically composed with institutional seal and QR barcode. Its SHA-256 hash will be broadcasted to the Ethereum smart contract from the backend issuer wallet.
          </div>

          <button
            type="submit"
            className="btn btn-gold btn-lg"
            style={{ width: "100%" }}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Executing Blockchain Transaction...
              </>
            ) : (
              <>
                <ShieldCheck size={20} />
                Generate & Register on Blockchain
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCertificatePage;
