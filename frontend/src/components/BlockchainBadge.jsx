import React, { useState, useEffect } from "react";
import { getBlockchainStatusApi } from "../services/api";
import { Copy, Check, Blocks, ExternalLink, Shield } from "lucide-react";

const BlockchainBadge = ({ compact = false }) => {
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchStatus = async () => {
      try {
        const res = await getBlockchainStatusApi();
        if (isMounted) {
          setStatus(res.data.blockchain);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setStatus({ connected: false });
          setLoading(false);
        }
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Checking blockchain...</div>;
  }

  if (!status || !status.connected) {
    return (
      <div style={{
        padding: "0.75rem 1rem",
        backgroundColor: "var(--status-tampered-bg)",
        border: "1px solid var(--status-tampered-border)",
        borderRadius: "var(--radius-md)",
        color: "var(--status-tampered-text)",
        fontSize: "0.85rem",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem"
      }}>
        <span>⚠</span>
        <strong>Blockchain Service Offline:</strong> Hardhat node not detected on port 8545.
      </div>
    );
  }

  if (compact) {
    return (
      <div style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.5rem",
        fontSize: "0.8rem",
        backgroundColor: "#f8fafc",
        padding: "0.3rem 0.6rem",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)"
      }}>
        <Blocks size={14} color="var(--primary)" />
        <span style={{ fontWeight: 600 }}>Block #{status.blockNumber}</span>
        <span style={{ color: "var(--text-muted)" }}>&middot;</span>
        <span className="font-mono text-muted" style={{ fontSize: "0.75rem" }}>
          {status.contractAddress ? `${status.contractAddress.substring(0, 8)}...${status.contractAddress.substring(36)}` : "Pending"}
        </span>
      </div>
    );
  }

  return (
    <div className="card" style={{
      backgroundColor: "#ffffff",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-md)",
      padding: "1.25rem",
      boxShadow: "var(--shadow-sm)"
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid var(--border)",
        paddingBottom: "0.75rem",
        marginBottom: "1rem"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Blocks size={20} color="var(--primary)" />
          <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--primary)" }}>
            Live Hardhat Blockchain Ledger
          </span>
        </div>
        <span className="badge badge-valid">
          <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }} />
          Online &middot; ChainId {status.chainId}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", fontSize: "0.85rem" }}>
        <div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase" }}>
            Smart Contract Address
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
            <span className="font-mono" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>
              {status.contractAddress || "Deploying..."}
            </span>
            {status.contractAddress && (
              <button
                onClick={() => copyToClipboard(status.contractAddress)}
                className="btn btn-outline btn-sm"
                style={{ padding: "0.2rem 0.4rem" }}
                title="Copy Address"
              >
                {copied ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
              </button>
            )}
          </div>
        </div>

        <div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase" }}>
            Current Block Number
          </div>
          <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginTop: "0.25rem" }}>
            #{status.blockNumber}
          </div>
        </div>

        <div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase" }}>
            Issuer Wallet Account
          </div>
          <div className="font-mono" style={{ fontSize: "0.75rem", color: "var(--text-main)", marginTop: "0.25rem" }}>
            {status.issuerAddress ? `${status.issuerAddress.substring(0, 12)}...${status.issuerAddress.substring(34)}` : "Not connected"}
          </div>
          {status.issuerBalance && (
            <div style={{ fontSize: "0.75rem", color: "var(--accent-gold)", fontWeight: 600 }}>
              Balance: {Number(status.issuerBalance).toFixed(4)} ETH
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlockchainBadge;
