import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, LogOut, User, FilePlus, Search, Award, Activity, Menu, X } from "lucide-react";
import { getBlockchainStatusApi } from "../services/api";

const Navbar = () => {
  const { user, logout, isIssuer, isStudent, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bcConnected, setBcConnected] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const checkBc = async () => {
      try {
        const res = await getBlockchainStatusApi();
        if (isMounted) {
          setBcConnected(res.data.blockchain?.connected || false);
        }
      } catch (e) {
        if (isMounted) setBcConnected(false);
      }
    };
    checkBc();
    const interval = setInterval(checkBc, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      backgroundColor: "var(--primary-dark)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      color: "#ffffff",
      position: "sticky",
      top: 0,
      zIndex: 100,
      boxShadow: "0 2px 10px rgba(0,0,0,0.15)"
    }}>
      <div className="container" style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "70px"
      }}>
        {/* Brand */}
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{
            background: "linear-gradient(135deg, var(--accent-gold), #8a6512)",
            padding: "0.5rem",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <ShieldCheck size={26} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <div style={{
              fontSize: "1.1rem",
              fontWeight: 800,
              letterSpacing: "0.03em",
              fontFamily: "var(--font-serif)",
              color: "#ffffff"
            }}>
              ACADEMIC LEDGER
            </div>
            <div style={{
              fontSize: "0.68rem",
              color: "var(--accent-gold-light)",
              letterSpacing: "0.06em",
              textTransform: "uppercase"
            }}>
              SHA-256 &middot; Ethereum Smart Contract
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <Link
            to="/verify"
            className="btn btn-sm"
            style={{
              backgroundColor: isActive("/verify") ? "rgba(197, 155, 39, 0.25)" : "transparent",
              color: isActive("/verify") ? "var(--accent-gold-light)" : "#e2e8f0",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <Search size={15} />
            Verify Certificate
          </Link>

          {isIssuer && (
            <>
              <Link
                to="/issuer/dashboard"
                style={{
                  color: isActive("/issuer/dashboard") ? "var(--accent-gold-light)" : "#cbd5e1",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                }}
              >
                Dashboard
              </Link>
              <Link
                to="/issuer/create-certificate"
                style={{
                  color: isActive("/issuer/create-certificate") ? "var(--accent-gold-light)" : "#cbd5e1",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem"
                }}
              >
                <FilePlus size={16} />
                Create Certificate
              </Link>
              <Link
                to="/issuer/certificates"
                style={{
                  color: isActive("/issuer/certificates") ? "var(--accent-gold-light)" : "#cbd5e1",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                }}
              >
                All Certificates
              </Link>
            </>
          )}

          {isStudent && (
            <Link
              to="/student/dashboard"
              style={{
                color: isActive("/student/dashboard") ? "var(--accent-gold-light)" : "#cbd5e1",
                fontSize: "0.9rem",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "0.3rem"
              }}
            >
              <Award size={16} />
              My Certificates
            </Link>
          )}

          {/* Blockchain Node Status Pill */}
          <div
            title={bcConnected ? "Hardhat Ethereum Node Online" : "Blockchain Node Offline"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.3rem 0.65rem",
              borderRadius: "9999px",
              backgroundColor: bcConnected ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              border: `1px solid ${bcConnected ? "#10b981" : "#ef4444"}`,
              fontSize: "0.72rem",
              fontWeight: 700,
              color: bcConnected ? "#34d399" : "#f87171",
            }}
          >
            <span style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: bcConnected ? "#10b981" : "#ef4444",
              boxShadow: bcConnected ? "0 0 8px #10b981" : "none"
            }} />
            {bcConnected ? "ON-CHAIN" : "OFF-CHAIN"}
          </div>

          {/* User Profile / Auth State */}
          {isAuthenticated ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginLeft: "0.5rem" }}>
              <div style={{
                textAlign: "right",
                fontSize: "0.8rem",
                lineHeight: "1.2"
              }}>
                <div style={{ fontWeight: 600, color: "#ffffff" }}>{user.name}</div>
                <div style={{ color: "var(--accent-gold-light)", fontSize: "0.7rem", fontWeight: 700 }}>
                  {user.role}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
                title="Log Out"
                style={{
                  color: "#cbd5e1",
                  borderColor: "rgba(255,255,255,0.2)",
                  padding: "0.4rem 0.6rem"
                }}
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-gold btn-sm">
              <User size={15} />
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
