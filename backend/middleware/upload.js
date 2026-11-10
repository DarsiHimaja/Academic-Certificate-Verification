const multer = require("multer");

// Use memory storage for fast, secure in-memory cryptographic hashing
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Check mime type and extension
  if (
    file.mimetype === "application/pdf" ||
    file.originalname.toLowerCase().endsWith(".pdf")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only authentic PDF documents (.pdf) are permitted"), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB limit
  },
  fileFilter: fileFilter,
});

module.exports = upload;
