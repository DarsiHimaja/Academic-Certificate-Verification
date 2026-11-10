import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Lock, User, GraduationCap, ShieldAlert, CheckCircle2, ArrowRight } from "lucide-react";

const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, isAuthenticated, isIssuer, isStudent } = useAuth();

  const [activeTab, setActiveTab] = useState(searchParams.get("role") === "ISSUER" ? "ISSUER" : "STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      if (isIssuer) navigate("/issuer/dashboard");
      else navigate("/student/dashboard");
    }
  }, [isAuthenticated, isIssuer, isStudent, navigate]);

  useEffect(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "ISSUER" || roleParam === "STUDENT") {
      setActiveTab(roleParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === "ISSUER") {
        navigate("/issuer/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid credentials or login server error."
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === "ISSUER") {
      setActiveTab("ISSUER");
      setEmail("issuer@pvpsit.edu.in");
      setPassword("password123");
    } else {
      setActiveTab("STUDENT");
      setEmail("student@pvpsit.edu.in");
      setPassword("password123");
    }
    setError("");
  };

  return (
    <div className="container" style={{ maxWidth: "480px", paddingTop: "3.5rem", paddingBottom: "3.5rem" }}>
      <div className="card" style={{ boxShadow: "var(--shadow-lg)" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          <div style={{
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            backgroundColor: "rgba(15, 43, 72, 0.08)",
            color: "var(--primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1rem"
          }}>
            {activeTab === "ISSUER" ? <Lock size={26} /> : <GraduationCap size={26} />}
          </div>

          <h2 style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.5rem",
            fontWeight: 700,
            color: "var(--primary)",
            marginBottom: "0.25rem"
          }}>
            {activeTab === "ISSUER" ? "Academic Issuer Portal" : "Student Credential Access"}
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Sign in to access blockchain certificate management
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{
          display: "flex",
          backgroundColor: "#f1f5f9",
          borderRadius: "var(--radius-md)",
          padding: "0.25rem",
          marginBottom: "1.5rem"
        }}>
          <button
            type="button"
            onClick={() => { setActiveTab("STUDENT"); setError(""); }}
            style={{
              flex: 1,
              padding: "0.6rem",
              borderRadius: "var(--radius-sm)",
              border: "none",
              backgroundColor: activeTab === "STUDENT" ? "#ffffff" : "transparent",
              color: activeTab === "STUDENT" ? "var(--primary)" : "var(--text-muted)",
              fontWeight: 700,
              fontSize: "0.85rem",
              boxShadow: activeTab === "STUDENT" ? "var(--shadow-sm)" : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.4rem"
            }}
          >
            <GraduationCap size={16} />
            Student
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("ISSUER"); setError(""); }}
            style={{
              flex: 1,
              padding: "0.6rem",
              borderRadius: "var(--radius-sm)",
              border: "none",
              backgroundColor: activeTab === "ISSUER" ? "#ffffff" : "transparent",
              color: activeTab === "ISSUER" ? "var(--primary)" : "var(--text-muted)",
              fontWeight: 700,
              fontSize: "0.85rem",
              boxShadow: activeTab === "ISSUER" ? "var(--shadow-sm)" : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.4rem"
            }}
          >
            <Lock size={16} />
            Issuer / Authority
          </button>
        </div>

        {/* Error Alert */}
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
            <ShieldAlert size={18} />
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="e.g. issuer@pvpsit.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "0.5rem" }}
            disabled={loading}
          >
            {loading ? "Authenticating..." : `Sign In as ${activeTab === "ISSUER" ? "Issuer" : "Student"}`}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        {/* Quick Fill Demo Credentials */}
        <div style={{
          marginTop: "1.75rem",
          paddingTop: "1.25rem",
          borderTop: "1px solid var(--border)",
          fontSize: "0.8rem",
          textAlign: "center"
        }}>
          <div style={{ color: "var(--text-muted)", marginBottom: "0.75rem", fontWeight: 600 }}>
            One-Click Demo Credentials:
          </div>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => fillDemo("ISSUER")}
              className="btn btn-outline btn-sm"
              style={{ fontSize: "0.75rem" }}
            >
              Fill Dean (Issuer)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("STUDENT")}
              className="btn btn-outline btn-sm"
              style={{ fontSize: "0.75rem" }}
            >
              Fill Aarav (Student)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
