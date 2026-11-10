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

// Ensure uploads folder and subdirectories exist
const uploadsDir = path.join(__dirname, "uploads");
const certsDir = path.join(uploadsDir, "certificates");
const qrsDir = path.join(uploadsDir, "qrcodes");
[uploadsDir, certsDir, qrsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Middleware
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files (PDFs and QR codes)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/verify", verifyRoutes);

// System Health & Diagnostics route
app.get("/api/health", async (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? "CONNECTED" : "DISCONNECTED";
  const blockchainStatus = await blockchainService.checkConnection();

  return res.status(200).json({
    status: "ONLINE",
    timestamp: new Date().toISOString(),
    services: {
      mongoDatabase: mongoStatus,
      blockchainNode: blockchainStatus.connected ? "CONNECTED" : "DISCONNECTED",
      contractAddress: blockchainService.contractAddress || "NOT_CONFIGURED",
    },
    blockchainDetails: blockchainStatus,
  });
});

// Global 404 handler for undefined API routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err);
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    error: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

// Connect to MongoDB & Start Server
if (process.env.NODE_ENV !== "test") {
  mongoose
    .connect(MONGODB_URI)
    .then(async () => {
      console.log(`[MongoDB] Connected successfully to: ${MONGODB_URI}`);

      // Check blockchain connection on startup
      const bc = await blockchainService.checkConnection();
      if (bc.connected) {
        console.log(`[Blockchain] Connected to Hardhat network (ChainId: ${bc.chainId}, Block: ${bc.blockNumber})`);
        console.log(`[Blockchain] Issuer Wallet: ${bc.issuerAddress}`);
        console.log(`[Blockchain] Contract Address: ${bc.contractAddress || "Pending deployment"}`);
      } else {
        console.warn(`[Blockchain] Warning: Node not reachable at ${process.env.BLOCKCHAIN_RPC_URL}`);
      }

      app.listen(PORT, () => {
        console.log(`>>> Academic Document Verification Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("[MongoDB] Connection failure:", err.message);
    });
}

module.exports = app;
