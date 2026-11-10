const crypto = require("crypto");
const fs = require("fs");

/**
 * Service to compute exact SHA-256 cryptographic hashes
 */
class HashService {
  /**
   * Compute SHA-256 hash from a Buffer (exact PDF bytes)
   * @param {Buffer} buffer
   * @returns {string} 64-character hexadecimal SHA-256 string
   */
  static calculateHashFromBuffer(buffer) {
    if (!buffer || !Buffer.isBuffer(buffer)) {
      throw new Error("Valid Buffer is required for calculating document hash");
    }
    return crypto.createHash("sha256").update(buffer).digest("hex");
  }

  /**
   * Compute SHA-256 hash directly from file path on disk
   * @param {string} filePath
   * @returns {string} 64-character hexadecimal SHA-256 string
   */
  static calculateHashFromFile(filePath) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found at path: ${filePath}`);
    }
    const fileBuffer = fs.readFileSync(filePath);
    return this.calculateHashFromBuffer(fileBuffer);
  }

  /**
   * Safe case-insensitive comparison of two SHA-256 hashes
   * @param {string} hashA
   * @param {string} hashB
   * @returns {boolean}
   */
  static compareHashes(hashA, hashB) {
    if (!hashA || !hashB) return false;
    return hashA.trim().toLowerCase() === hashB.trim().toLowerCase();
  }
}

module.exports = HashService;
