/**
 * Validate the uploaded document's actual file signature.
 * A filename or multipart MIME type alone is not proof that a file is a PDF.
 */
module.exports = (req, res, next) => {
  const file = req.file;
  if (!file || !Buffer.isBuffer(file.buffer)) {
    return res.status(400).json({
      success: false,
      verificationStatus: "ERROR",
      message: "A PDF document is required",
    });
  }

  if (file.buffer.length < 8 || file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return res.status(415).json({
      success: false,
      verificationStatus: "ERROR",
      message: "The uploaded file does not have a valid PDF signature",
    });
  }

  next();
};
