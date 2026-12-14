require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const authRoutes = require("./routes/authRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const verifyRoutes = require("./routes/verifyRoutes");
const blockchainService = require("./services/blockchainService");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/academic_verification";

const uploadsDir = path.join(__dirname, "uploads");
[uploadsDir, path.join(uploadsDir, "certificates"), path.join(uploadsDir, "qrcodes")]
  .forEach(dir => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); });

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map(v => v.trim()) : "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Do not expose the uploads directory as static content. PDFs are served only
// through the authenticated, ownership-checked download endpoint.
app.use("/api/auth", authRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/verify", verifyRoutes);

app.get("/api/health", async (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? "CONNECTED" : "DISCONNECTED";
  let blockchainStatus = { connected: false };
  try { blockchainStatus = await blockchainService.checkConnection(); } catch (_) {}
  return res.status(200).json({
    status: "ONLINE", timestamp: new Date().toISOString(),
    services: {
      mongoDatabase: mongoStatus,
      blockchainNode: blockchainStatus.connected ? "CONNECTED" : "DISCONNECTED",
      contractAddress: blockchainService.contractAddress || "NOT_CONFIGURED",
    },
  });
});

app.use((req, res) => res.status(404).json({ success: false, message: "API route not found" }));
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err.message);
  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal server error" : err.message,
  });
});

if (process.env.NODE_ENV !== "test") {
  mongoose.connect(MONGODB_URI)
    .then(async () => {
      console.log("[MongoDB] Connected successfully");
      const bc = await blockchainService.checkConnection();
      if (bc.connected) {
        console.log(`[Blockchain] Connected (ChainId: ${bc.chainId}, Block: ${bc.blockNumber})`);
      } else {
        console.warn("[Blockchain] Node is not reachable");
      }
      app.listen(PORT, () => console.log(`Academic Verification API running on port ${PORT}`));
    })
    .catch(err => console.error("[MongoDB] Connection failure:", err.message));
}

module.exports = app;
