import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getCertificatesApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { QRCodeSVG } from "qrcode.react";
import {
  Award,
  Download,
  Eye,
  Search,
  CheckCircle2,
  Calendar,
  Building,
  QrCode,
  FileCheck
} from "lucide-react";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrModalCert, setQrModalCert] = useState(null);

  useEffect(() => {
    const fetchStudentCerts = async () => {
      try {
        setLoading(true);
        const res = await getCertificatesApi();
        setCertificates(res.data.certificates || []);
      } catch (err) {
        console.error("Failed to fetch student certificates:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentCerts();
  }, []);

  return (
    <div className="container" style={{ paddingTop: "2.5rem", paddingBottom: "3.5rem" }}>
      {/* Student Welcome Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem",
        marginBottom: "2rem"
      }}>
        <div>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            color: "var(--accent-gold)",
            fontSize: "0.8rem",
            fontWeight: 700,
            textTransform: "uppercase",
            marginBottom: "0.4rem"
          }}>
            <Award size={16} />
            Verified Student Credential Locker
          </div>
          <h1 style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.9rem",
            fontWeight: 800,
            color: "var(--primary)"
          }}>
            Welcome, {user?.name || "Student"}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Student ID: <strong>{user?.studentId || "22501A0501"}</strong> &middot; Prasad V. Potluri Siddhartha Institute of Technology
          </p>
        </div>

        <Link to="/verify" className="btn btn-outline">
          <Search size={16} />
          Public Verification Tool
        </Link>
      </div>

      {/* Certificates Section */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--primary)" }}>
          My Registered Academic Certificates
        </h2>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          All certificates listed below are cryptographically anchored to the Ethereum blockchain.
        </p>
      </div>

      {loading ? (
        <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
          Loading your certificates...
        </div>
      ) : certificates.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
          <FileCheck size={40} color="var(--accent-gold)" style={{ margin: "0 auto 1rem" }} />
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>
            No Certificates Registered Yet
          </h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", maxWidth: "480px", margin: "0 auto 1.5rem" }}>
            Your academic certificates have not yet been registered by the institution.
            Once issued by the Dean or Controller of Examinations, they will appear here automatically.
          </p>
          <Link to="/verify" className="btn btn-primary">
            Verify a Certificate ID
          </Link>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.5rem"
        }}>
          {certificates.map((cert) => (
            <div key={cert._id} className="card" style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              borderTop: `4px solid ${cert.status === "ACTIVE" ? "var(--status-valid-border)" : "var(--status-revoked-border)"}`
            }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                  <span className={`badge ${cert.status === "ACTIVE" ? "badge-valid" : "badge-revoked"}`}>
                    {cert.status}
                  </span>
                  <span className="font-mono text-muted" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                    {cert.certificateId}
                  </span>
                </div>

                <h3 style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  color: "var(--primary)",
                  marginBottom: "0.5rem"
                }}>
                  {cert.course}
                </h3>

                <div style={{ fontSize: "0.85rem", color: "var(--accent-gold)", fontWeight: 600, marginBottom: "0.75rem" }}>
                  {cert.certificateType}
                </div>

                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.3rem" }}>
                  Conferred: {cert.issueDate}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  Institution: {cert.institution}
                </div>
              </div>

              {/* Actions Footer */}
              <div style={{
                borderTop: "1px solid var(--border)",
                paddingTop: "1rem",
                marginTop: "1.25rem",
                display: "flex",
                gap: "0.5rem",
                flexWrap: "wrap"
              }}>
                <a
                  href={cert.pdfDownloadUrl}
                  className="btn btn-primary btn-sm"
                  download
                  style={{ flex: 1 }}
                >
                  <Download size={14} />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setQrModalCert(cert)}
                  className="btn btn-outline btn-sm"
                  title="View Verification QR Code"
                >
                  <QrCode size={14} />
                  QR
                </button>
                <Link
                  to={`/student/certificates/${cert.certificateId}`}
                  className="btn btn-outline btn-sm"
                  title="View Full Record"
                >
                  <Eye size={14} />
                </Link>
                <Link
                  to={`/verify/${cert.certificateId}`}
                  className="btn btn-outline btn-sm"
                  title="Public Verification"
                >
                  <Search size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Code Modal for Student */}
      {qrModalCert && (
        <div style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.65)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem"
        }}>
          <div className="card" style={{ maxWidth: "380px", width: "100%", textAlign: "center", backgroundColor: "#ffffff" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>
              Certificate QR Code
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>
              Scan with smartphone camera to open instant blockchain verification
            </p>

            <div style={{
              backgroundColor: "#ffffff",
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              display: "inline-block",
              marginBottom: "1rem"
            }}>
              <QRCodeSVG
                value={qrModalCert.verificationUrl}
                size={180}
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="font-mono" style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--primary)", marginBottom: "1rem" }}>
              {qrModalCert.certificateId}
            </div>

            <button
              onClick={() => setQrModalCert(null)}
              className="btn btn-outline btn-sm"
              style={{ width: "100%" }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
