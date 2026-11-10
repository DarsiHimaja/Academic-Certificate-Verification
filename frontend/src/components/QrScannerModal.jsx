import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X, Camera, Upload, AlertCircle } from "lucide-react";

const QrScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [scanMode, setScanMode] = useState("camera"); // 'camera' or 'file'
  const [errorMessage, setErrorMessage] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }

    if (scanMode === "camera") {
      startCameraScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen, scanMode]);

  const stopScanner = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        console.warn("Error stopping QR scanner:", err);
      }
      setIsScanning(false);
    }
  };

  const parseCertificateId = (decodedText) => {
    if (!decodedText) return "";
    let cleanText = decodedText.trim();
    // If it's a URL like http://localhost:5173/verify/PVPSIT-CSE-2026-001
    if (cleanText.includes("/verify/")) {
      const parts = cleanText.split("/verify/");
      cleanText = parts[1].split("?")[0].split("#")[0];
    }
    return cleanText.trim().toUpperCase();
  };

  const handleScanData = (decodedText) => {
    const certId = parseCertificateId(decodedText);
    stopScanner();
    onScanSuccess(certId);
    onClose();
  };

  const startCameraScanner = async () => {
    setErrorMessage("");
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("qr-reader-container");
      }

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          handleScanData(decodedText);
        },
        (error) => {
          // ignore transient frame decode failures
        }
      );
      setIsScanning(true);
    } catch (err) {
      console.warn("Camera start failed:", err);
      setErrorMessage("Could not access camera. Please allow camera permissions or upload a QR image instead.");
      setIsScanning(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setErrorMessage("");
    try {
      const html5QrCode = new Html5Qrcode("qr-file-container");
      const result = await html5QrCode.scanFile(file, true);
      handleScanData(result);
    } catch (err) {
      setErrorMessage("No QR code detected in the uploaded image. Please ensure the QR is clear and well-lit.");
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0, 0, 0, 0.75)",
      zIndex: 1000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1rem",
    }}>
      <div className="card" style={{
        width: "100%",
        maxWidth: "480px",
        backgroundColor: "#ffffff",
        position: "relative",
        padding: "1.5rem",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)" }}>
              Scan Verification QR Code
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Point camera at certificate QR code or upload image
            </p>
          </div>
          <button onClick={onClose} className="btn btn-outline btn-sm" style={{ padding: "0.3rem 0.5rem" }}>
            <X size={18} />
          </button>
        </div>

        {/* Tab switch between camera & file upload */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
          <button
            onClick={() => { setScanMode("camera"); setErrorMessage(""); }}
            className={`btn btn-sm ${scanMode === "camera" ? "btn-primary" : "btn-outline"}`}
            style={{ flex: 1 }}
          >
            <Camera size={15} />
            Camera
          </button>
          <button
            onClick={() => { stopScanner(); setScanMode("file"); setErrorMessage(""); }}
            className={`btn btn-sm ${scanMode === "file" ? "btn-primary" : "btn-outline"}`}
            style={{ flex: 1 }}
          >
            <Upload size={15} />
            Upload Image
          </button>
        </div>

        {/* Camera container */}
        {scanMode === "camera" && (
          <div style={{
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            backgroundColor: "#000",
            minHeight: "280px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}>
            <div id="qr-reader-container" style={{ width: "100%" }}></div>
          </div>
        )}

        {/* File upload container */}
        {scanMode === "file" && (
          <div style={{
            border: "2px dashed var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "2rem 1rem",
            textAlign: "center",
            backgroundColor: "#f8fafc",
          }}>
            <div id="qr-file-container" style={{ display: "none" }}></div>
            <Upload size={36} color="var(--accent-gold)" style={{ margin: "0 auto 0.75rem" }} />
            <div style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.25rem" }}>
              Upload QR Code Image
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              PNG, JPG, or screenshot containing the certificate QR
            </div>
            <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
              Select QR Image
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: "none" }}
              />
            </label>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div style={{
            marginTop: "1rem",
            padding: "0.65rem",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--status-tampered-bg)",
            border: "1px solid var(--status-tampered-border)",
            color: "var(--status-tampered-text)",
            fontSize: "0.8rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            <AlertCircle size={16} />
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default QrScannerModal;
