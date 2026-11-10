import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCheck,
  Blocks,
  Copy,
  Check,
  Download,
  Calendar,
  User,
  GraduationCap,
  Building
} from "lucide-react";

const VerificationResult = ({ result, methodUsed }) => {
  const [copiedField, setCopiedField] = useState("");

  useEffect(() => {
    if (result && result.verificationStatus === "VALID") {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#10b981", "#c59b27", "#0f2b48"]
        });
      } catch (e) {
        // ignore if canvas-confetti fails
      }
    }
  }, [result]);

  if (!result) return null;

  const { verificationStatus, certificateId, blockchain, metadata, message, computedHash, onChainHash } = result;

  const copyText = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const isCompleteHashMatch = result.hashesMatch !== undefined ? result.hashesMatch : true;

  // 1. VALID CERTIFICATE
  if (verificationStatus === "VALID") {
    return (
      <div className="card" style={{
        border: "2px solid var(--status-valid-border)",
        backgroundColor: "#ffffff",
        overflow: "hidden",
        marginTop: "1.5rem"
      }}>
        {/* Banner */}
        <div style={{
          backgroundColor: "var(--status-valid-bg)",
          borderBottom: "1px solid rgba(16, 185, 129, 0.2)",
          padding: "1.25rem 1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem"
        }}>
          <div style={{
            backgroundColor: "#10b981",
            borderRadius: "50%",
            width: "44px",
            height: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            flexShrink: 0
          }}>
            <CheckCircle2 size={28} />
          </div>
          <div>
            <div style={{
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "var(--status-valid-text)",
              letterSpacing: "0.02em"
            }}>
              ✓ VALID ACADEMIC CERTIFICATE
            </div>
            <div style={{ fontSize: "0.85rem", color: "#047857" }}>
              Cryptographically verified on the Ethereum blockchain ledger via SHA-256.
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: "1.5rem" }}>
          {/* Integrity Badges */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "0.75rem",
            marginBottom: "1.5rem"
          }}>
            <div style={{
              padding: "0.75rem",
              backgroundColor: "#f8fafc",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem"
            }}>
              <CheckCircle2 size={20} color="#10b981" />
              <div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Document Integrity
                </div>
                <div style={{ fontWeight: 700, color: "#10b981", fontSize: "0.9rem" }}>
                  VERIFIED AUTHENTIC
                </div>
              </div>
            </div>

            <div style={{
              padding: "0.75rem",
              backgroundColor: "#f8fafc",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem"
            }}>
              <Blocks size={20} color="var(--primary)" />
              <div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Blockchain Status
                </div>
                <div style={{ fontWeight: 700, color: "var(--primary)", fontSize: "0.9rem" }}>
                  IMMUTABLE ON-CHAIN
                </div>
              </div>
            </div>

            <div style={{
              padding: "0.75rem",
              backgroundColor: "#f8fafc",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem"
            }}>
              <FileCheck size={20} color="var(--accent-gold)" />
              <div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Certificate Status
                </div>
                <div style={{ fontWeight: 700, color: "#10b981", fontSize: "0.9rem" }}>
                  ACTIVE (CONFIRMED)
                </div>
              </div>
            </div>
          </div>

          {/* Academic Details (if available) */}
          {metadata && (
            <div style={{
              backgroundColor: "#fdf8ee",
              border: "1px solid rgba(197, 155, 39, 0.25)",
              borderRadius: "var(--radius-md)",
              padding: "1.25rem",
              marginBottom: "1.5rem"
            }}>
              <div style={{
                fontFamily: "var(--font-serif)",
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--primary)",
                marginBottom: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                <GraduationCap size={20} color="var(--accent-gold)" />
                Conferred Academic Credential Information
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", fontSize: "0.875rem" }}>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>STUDENT NAME</span>
                  <strong style={{ fontSize: "1rem", color: "var(--primary)" }}>{metadata.studentName}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>STUDENT IDENTIFICATION NUMBER</span>
                  <strong>{metadata.studentId}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>PROGRAM & COURSE</span>
                  <strong>{metadata.course}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>CONFERRING INSTITUTION</span>
                  <strong>{metadata.institution}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>CREDENTIAL TYPE</span>
                  <strong>{metadata.certificateType}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>DATE OF CONFERRAL</span>
                  <strong>{metadata.issueDate}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Blockchain Cryptographic Evidence */}
          <div style={{
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1.25rem",
            backgroundColor: "#ffffff"
          }}>
            <h4 style={{
              fontSize: "0.85rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "var(--primary)",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
              <Blocks size={16} />
              Authoritative On-Chain Blockchain Evidence
            </h4>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", fontSize: "0.85rem" }}>
              {/* Certificate ID */}
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  UNIQUE CERTIFICATE IDENTIFIER
                </span>
                <span className="font-mono" style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--primary)" }}>
                  {certificateId}
                </span>
              </div>

              {/* SHA-256 Hash */}
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  REGISTERED SHA-256 DOCUMENT HASH
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                  <span className="font-mono hash-pill" style={{ backgroundColor: "#f0fdf4", borderColor: "#86efac", color: "#166534" }}>
                    {blockchain?.documentHash || onChainHash}
                  </span>
                  <button
                    onClick={() => copyText(blockchain?.documentHash || onChainHash, "hash")}
                    className="btn btn-outline btn-sm"
                    style={{ padding: "0.2rem 0.4rem" }}
                  >
                    {copiedField === "hash" ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                  </button>
                </div>
              </div>

              {/* Smart Contract Address */}
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                  ETHEREUM SMART CONTRACT ADDRESS
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                  <span className="font-mono hash-pill">
                    {blockchain?.contractAddress}
                  </span>
                  <button
                    onClick={() => copyText(blockchain?.contractAddress, "contract")}
                    className="btn btn-outline btn-sm"
                    style={{ padding: "0.2rem 0.4rem" }}
                  >
                    {copiedField === "contract" ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                  </button>
                </div>
              </div>

              {/* Transaction Hash */}
              {blockchain?.transactionHash && (
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                    REGISTRATION TRANSACTION HASH
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.2rem" }}>
                    <span className="font-mono hash-pill">
                      {blockchain.transactionHash}
                    </span>
                    <button
                      onClick={() => copyText(blockchain.transactionHash, "tx")}
                      className="btn btn-outline btn-sm"
                      style={{ padding: "0.2rem 0.4rem" }}
                    >
                      {copiedField === "tx" ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Issuer Address & Timestamp */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginTop: "0.25rem" }}>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                    ISSUING BLOCKCHAIN SIGNER
                  </span>
                  <span className="font-mono" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>
                    {blockchain?.issuer}
                  </span>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>
                    ON-CHAIN TIMESTAMP
                  </span>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    {blockchain?.registrationDate ? new Date(blockchain.registrationDate).toLocaleString() : "Confirmed"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. TAMPERED CERTIFICATE
  if (verificationStatus === "TAMPERED") {
    return (
      <div className="card" style={{
        border: "2px solid var(--status-tampered-border)",
        backgroundColor: "#ffffff",
        overflow: "hidden",
        marginTop: "1.5rem"
      }}>
        {/* Banner */}
        <div style={{
          backgroundColor: "var(--status-tampered-bg)",
          borderBottom: "1px solid rgba(239, 68, 68, 0.2)",
          padding: "1.25rem 1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem"
        }}>
          <div style={{
            backgroundColor: "#ef4444",
            borderRadius: "50%",
            width: "44px",
            height: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            flexShrink: 0
          }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <div style={{
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "var(--status-tampered-text)",
              letterSpacing: "0.02em"
            }}>
              ⚠ TAMPERED CERTIFICATE DETECTED
            </div>
            <div style={{ fontSize: "0.85rem", color: "#b91c1c" }}>
              The uploaded document bytes do not match the cryptographic hash recorded on the blockchain.
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: "1.5rem" }}>
          <p style={{ color: "var(--status-tampered-text)", fontSize: "0.95rem", marginBottom: "1.25rem", lineHeight: "1.5" }}>
            The SHA-256 checksum calculated from the uploaded PDF document was compared against the authoritative,
            immutable ledger record for Certificate ID <strong>{certificateId}</strong>. A discrepancy was detected,
            confirming that this document has been altered, forged, or replaced.
          </p>

          {/* Hash Comparison Box */}
          <div style={{
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "var(--radius-md)",
            padding: "1.25rem",
            marginBottom: "1.25rem"
          }}>
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#991b1b", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                ✕ Uploaded Document SHA-256 (Calculated Now)
              </div>
              <div className="font-mono" style={{
                backgroundColor: "#ffffff",
                padding: "0.5rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                border: "1px solid #f87171",
                fontSize: "0.8rem",
                wordBreak: "break-all",
                color: "#b91c1c",
                fontWeight: 600
              }}>
                {computedHash}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#166534", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                ✓ Authentic Blockchain SHA-256 (On-Chain Record)
              </div>
              <div className="font-mono" style={{
                backgroundColor: "#ffffff",
                padding: "0.5rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                border: "1px solid #86efac",
                fontSize: "0.8rem",
                wordBreak: "break-all",
                color: "#166534",
                fontWeight: 600
              }}>
                {onChainHash || blockchain?.documentHash}
              </div>
            </div>
          </div>

          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Smart Contract Address: <span className="font-mono">{blockchain?.contractAddress}</span>
          </div>
        </div>
      </div>
    );
  }

  // 3. REVOKED CERTIFICATE
  if (verificationStatus === "REVOKED") {
    return (
      <div className="card" style={{
        border: "2px solid var(--status-revoked-border)",
        backgroundColor: "#ffffff",
        overflow: "hidden",
        marginTop: "1.5rem"
      }}>
        {/* Banner */}
        <div style={{
          backgroundColor: "var(--status-revoked-bg)",
          borderBottom: "1px solid rgba(245, 158, 11, 0.2)",
          padding: "1.25rem 1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem"
        }}>
          <div style={{
            backgroundColor: "#f59e0b",
            borderRadius: "50%",
            width: "44px",
            height: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            flexShrink: 0
          }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <div style={{
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "var(--status-revoked-text)",
              letterSpacing: "0.02em"
            }}>
              ⚠ REVOKED CERTIFICATE
            </div>
            <div style={{ fontSize: "0.85rem", color: "#b45309" }}>
              This certificate was previously registered on the blockchain but has been officially REVOKED by the issuing authority.
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: "1.5rem" }}>
          <p style={{ color: "var(--text-main)", fontSize: "0.95rem", marginBottom: "1.25rem" }}>
            The certificate identifier <strong>{certificateId}</strong> was originally registered on the blockchain,
            but its on-chain status is set to <strong>REVOKED (Status = 1)</strong>.
            This credential is invalid for any official, legal, or academic verification.
          </p>

          <div style={{
            backgroundColor: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
            marginBottom: "1rem",
            fontSize: "0.85rem"
          }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>CERTIFICATE ID</span>
                <span className="font-mono" style={{ fontWeight: 700 }}>{certificateId}</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>ON-CHAIN STATUS</span>
                <span className="badge badge-revoked">REVOKED ON-CHAIN</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>ISSUER ADDRESS</span>
                <span className="font-mono" style={{ fontSize: "0.75rem" }}>{blockchain?.issuer}</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block" }}>REVOCATION TX</span>
                <span className="font-mono" style={{ fontSize: "0.75rem" }}>
                  {blockchain?.revocationTxHash ? `${blockchain.revocationTxHash.substring(0, 16)}...` : "Confirmed on-chain"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. NOT FOUND
  if (verificationStatus === "NOT FOUND") {
    return (
      <div className="card" style={{
        border: "2px solid #cbd5e1",
        backgroundColor: "#ffffff",
        overflow: "hidden",
        marginTop: "1.5rem"
      }}>
        {/* Banner */}
        <div style={{
          backgroundColor: "#f8fafc",
          borderBottom: "1px solid var(--border)",
          padding: "1.25rem 1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem"
        }}>
          <div style={{
            backgroundColor: "#64748b",
            borderRadius: "50%",
            width: "44px",
            height: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            flexShrink: 0
          }}>
            <XCircle size={28} />
          </div>
          <div>
            <div style={{
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "#334155",
              letterSpacing: "0.02em"
            }}>
              ✕ CERTIFICATE NOT FOUND
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              No blockchain record exists for certificate ID: <strong>{certificateId}</strong>
            </div>
          </div>
        </div>

        <div style={{ padding: "1.5rem", fontSize: "0.9rem", color: "var(--text-muted)" }}>
          <p style={{ marginBottom: "0.5rem" }}>
            The smart contract registry was queried for this certificate identifier, but no transaction or record has ever been registered for it.
          </p>
          <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
            <li>Please double check the spelling or format of the Certificate ID (e.g. PVPSIT-CSE-2026-001).</li>
            <li>If you scanned a QR code, ensure it belongs to an authentic academic credential issued by this institution.</li>
          </ul>
        </div>
      </div>
    );
  }

  return null;
};

export default VerificationResult;
