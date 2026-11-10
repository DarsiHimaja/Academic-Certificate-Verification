import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import VerifyPage from "./pages/VerifyPage";
import IssuerDashboard from "./pages/IssuerDashboard";
import CreateCertificatePage from "./pages/CreateCertificatePage";
import IssuerCertificatesPage from "./pages/IssuerCertificatesPage";
import CertificateDetailPage from "./pages/CertificateDetailPage";
import StudentDashboard from "./pages/StudentDashboard";

// Role-based route guard
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "4rem 0", textAlign: "center", color: "var(--text-muted)" }}>
        Loading session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?role=${allowedRole || "STUDENT"}`} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "ISSUER" ? "/issuer/dashboard" : "/student/dashboard"}
        replace
      />
    );
  }

  return children;
};

function AppContent() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/verify/:certificateId" element={<VerifyPage />} />

          {/* Issuer Protected Routes */}
          <Route
            path="/issuer/dashboard"
            element={
              <ProtectedRoute allowedRole="ISSUER">
                <IssuerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issuer/create-certificate"
            element={
              <ProtectedRoute allowedRole="ISSUER">
                <CreateCertificatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issuer/certificates"
            element={
              <ProtectedRoute allowedRole="ISSUER">
                <IssuerCertificatesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issuer/certificates/:id"
            element={
              <ProtectedRoute allowedRole="ISSUER">
                <CertificateDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Student Protected Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/certificates"
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/certificates/:id"
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <CertificateDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
