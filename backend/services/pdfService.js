const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const QRCode = require("qrcode");
const fs = require("fs");
const path = require("path");

class PdfService {
  /**
   * Generates a final, high-quality academic certificate PDF with embedded QR code.
   *
   * @param {Object} certData
   * @param {string} certData.certificateId
   * @param {string} certData.studentName
   * @param {string} certData.studentId
   * @param {string} certData.course
   * @param {string} certData.institution
   * @param {string} certData.certificateType
   * @param {string} certData.issueDate
   * @param {string} frontendBaseUrl
   * @returns {Promise<{ pdfBuffer: Buffer, qrBuffer: Buffer, verificationUrl: string }>}
   */
  static async generateCertificatePdf(certData, frontendBaseUrl = "http://localhost:5173") {
    // 1. Create a new PDF document (A4 Landscape: 841.89 x 595.28 pt)
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([841.89, 595.28]);
    const { width, height } = page.getSize();

    // 2. Load standard fonts
    const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const timesRomanItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const courier = await pdfDoc.embedFont(StandardFonts.Courier);

    // 3. Color Palette
    const navy = rgb(0.08, 0.18, 0.36); // #142e5c
    const deepGold = rgb(0.72, 0.53, 0.16); // #b88729
    const lightGold = rgb(0.96, 0.94, 0.88);
    const darkGray = rgb(0.2, 0.2, 0.2);
    const borderGray = rgb(0.85, 0.85, 0.85);

    // 4. Background & Decorative Borders
    // Outer decorative border
    page.drawRectangle({
      x: 20,
      y: 20,
      width: width - 40,
      height: height - 40,
      borderColor: navy,
      borderWidth: 3.5,
      color: lightGold,
    });

    // Inner fine border
    page.drawRectangle({
      x: 28,
      y: 28,
      width: width - 56,
      height: height - 56,
      borderColor: deepGold,
      borderWidth: 1.5,
      color: rgb(1, 1, 1),
    });

    // Inner accent margin line
    page.drawRectangle({
      x: 32,
      y: 32,
      width: width - 64,
      height: height - 64,
      borderColor: rgb(0.92, 0.92, 0.92),
      borderWidth: 0.5,
    });

    // Decorative corner diamonds
    const cornerSize = 10;
    const corners = [
      { x: 32, y: 32 },
      { x: width - 42, y: 32 },
      { x: 32, y: height - 42 },
      { x: width - 42, y: height - 42 },
    ];
    for (const c of corners) {
      page.drawRectangle({
        x: c.x,
        y: c.y,
        width: cornerSize,
        height: cornerSize,
        color: deepGold,
      });
    }

    // 5. Header Section: Institution & Credential Title
    const institutionText = (certData.institution || "INSTITUTION OF HIGHER EDUCATION").toUpperCase();
    const instWidth = timesRomanBold.widthOfTextAtSize(institutionText, 22);
    page.drawText(institutionText, {
      x: (width - instWidth) / 2,
      y: height - 80,
      size: 22,
      font: timesRomanBold,
      color: navy,
    });

    const subHeader = "EXCELLENCE IN ACADEMIC DISTINCTION & ACCREDITATION";
    const subHeaderWidth = helvetica.widthOfTextAtSize(subHeader, 8.5);
    page.drawText(subHeader, {
      x: (width - subHeaderWidth) / 2,
      y: height - 96,
      size: 8.5,
      font: helvetica,
      color: deepGold,
    });

    // Header divider line
    page.drawLine({
      start: { x: (width - 450) / 2, y: height - 106 },
      end: { x: (width + 450) / 2, y: height - 106 },
      thickness: 1,
      color: deepGold,
    });

    // Certificate Type / Main Title
    const certTypeHeader = (certData.certificateType || "ACADEMIC DEGREE").toUpperCase();
    const certTitle = `OFFICIAL CERTIFICATE OF ${certTypeHeader}`;
    const certTitleWidth = timesRomanBold.widthOfTextAtSize(certTitle, 18);
    page.drawText(certTitle, {
      x: (width - certTitleWidth) / 2,
      y: height - 138,
      size: 18,
      font: timesRomanBold,
      color: navy,
    });

    // 6. Presentation Body
    const preamble = "This is to certify that";
    const preambleWidth = timesRomanItalic.widthOfTextAtSize(preamble, 14);
    page.drawText(preamble, {
      x: (width - preambleWidth) / 2,
      y: height - 175,
      size: 14,
      font: timesRomanItalic,
      color: darkGray,
    });

    // Student Name (Prominent)
    const studentName = certData.studentName || "Student Name";
    const studentNameWidth = timesRomanBold.widthOfTextAtSize(studentName, 26);
    page.drawText(studentName, {
      x: (width - studentNameWidth) / 2,
      y: height - 215,
      size: 26,
      font: timesRomanBold,
      color: navy,
    });

    // Underline for student name
    page.drawLine({
      start: { x: (width - Math.max(studentNameWidth, 320)) / 2, y: height - 222 },
      end: { x: (width + Math.max(studentNameWidth, 320)) / 2, y: height - 222 },
      thickness: 1,
      color: deepGold,
    });

    // Student ID & Details
    const studentIdText = `Student Identification Number: ${certData.studentId}`;
    const studentIdWidth = helveticaBold.widthOfTextAtSize(studentIdText, 11);
    page.drawText(studentIdText, {
      x: (width - studentIdWidth) / 2,
      y: height - 243,
      size: 11,
      font: helveticaBold,
      color: darkGray,
    });

    // Completion text
    const completionText =
      "has successfully completed the prescribed curriculum, examinations, and institutional requirements for the award of";
    const compWidth = timesRoman.widthOfTextAtSize(completionText, 12);
    page.drawText(completionText, {
      x: (width - compWidth) / 2,
      y: height - 275,
      size: 12,
      font: timesRoman,
      color: darkGray,
    });

    // Course / Program
    const courseText = certData.course || "Curriculum / Specialization";
    const courseWidth = timesRomanBold.widthOfTextAtSize(courseText, 17);
    page.drawText(courseText, {
      x: (width - courseWidth) / 2,
      y: height - 305,
      size: 17,
      font: timesRomanBold,
      color: navy,
    });

    // Issue Date
    const issueDateText = `Conferred and Issued on: ${certData.issueDate || new Date().toISOString().split("T")[0]}`;
    const issueDateWidth = timesRomanItalic.widthOfTextAtSize(issueDateText, 11);
    page.drawText(issueDateText, {
      x: (width - issueDateWidth) / 2,
      y: height - 330,
      size: 11,
      font: timesRomanItalic,
      color: darkGray,
    });

    // 7. Security & Blockchain Notice
    const secBoxY = height - 395;
    page.drawRectangle({
      x: 180,
      y: secBoxY,
      width: width - 360,
      height: 48,
      borderColor: deepGold,
      borderWidth: 0.8,
      color: rgb(0.98, 0.97, 0.95),
    });

    const secTitle = "IMMUTABLE BLOCKCHAIN RECORD VERIFICATION";
    const secTitleWidth = helveticaBold.widthOfTextAtSize(secTitle, 8.5);
    page.drawText(secTitle, {
      x: (width - secTitleWidth) / 2,
      y: secBoxY + 32,
      size: 8.5,
      font: helveticaBold,
      color: navy,
    });

    const certIdNotice = `Certificate Identifier: ${certData.certificateId}`;
    const certIdWidth = courier.widthOfTextAtSize(certIdNotice, 9);
    page.drawText(certIdNotice, {
      x: (width - certIdWidth) / 2,
      y: secBoxY + 18,
      size: 9,
      font: courier,
      color: navy,
    });

    const secDesc = "Tamper-evident credential cryptographically anchored to Ethereum Smart Contract";
    const secDescWidth = helvetica.widthOfTextAtSize(secDesc, 7.5);
    page.drawText(secDesc, {
      x: (width - secDescWidth) / 2,
      y: secBoxY + 7,
      size: 7.5,
      font: helvetica,
      color: darkGray,
    });

    // 8. Generate QR Code
    const verificationUrl = `${frontendBaseUrl.replace(/\/$/, "")}/verify/${certData.certificateId}`;
    const qrBuffer = await QRCode.toBuffer(verificationUrl, {
      errorCorrectionLevel: "H",
      type: "png",
      margin: 1,
      width: 250,
      color: {
        dark: "#0b1d3a",
        light: "#ffffff",
      },
    });

    const qrImage = await pdfDoc.embedPng(qrBuffer);
    const qrSize = 92;
    const qrX = 60;
    const qrY = 62;

    // Draw QR Code
    page.drawImage(qrImage, {
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
    });

    // QR Border
    page.drawRectangle({
      x: qrX - 2,
      y: qrY - 2,
      width: qrSize + 4,
      height: qrSize + 4,
      borderColor: deepGold,
      borderWidth: 1,
    });

    // QR Labels
    page.drawText("SCAN TO VERIFY", {
      x: qrX + 8,
      y: qrY - 12,
      size: 7.5,
      font: helveticaBold,
      color: navy,
    });
    page.drawText("Decentralized Ledger", {
      x: qrX + 4,
      y: qrY - 21,
      size: 6.5,
      font: helvetica,
      color: darkGray,
    });

    // 9. Signatures Section (Right side)
    const sigX = width - 240;
    const sigY = 95;

    // Signature 1: Dean / Controller
    page.drawLine({
      start: { x: sigX, y: sigY },
      end: { x: sigX + 160, y: sigY },
      thickness: 1,
      color: darkGray,
    });

    page.drawText("Dr. Academic Dean", {
      x: sigX + 28,
      y: sigY + 6,
      size: 11,
      font: timesRomanItalic,
      color: navy,
    });

    page.drawText("Dean of Academic Affairs", {
      x: sigX + 22,
      y: sigY - 14,
      size: 8,
      font: helveticaBold,
      color: darkGray,
    });

    page.drawText("Authorized Issuing Authority", {
      x: sigX + 18,
      y: sigY - 24,
      size: 7.5,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    });

    // 10. Center Seal / Badge Graphic
    const sealX = width / 2;
    const sealY = 100;
    page.drawCircle({
      x: sealX,
      y: sealY,
      size: 26,
      borderColor: deepGold,
      borderWidth: 1.5,
      color: rgb(0.97, 0.95, 0.9),
    });

    page.drawText("SEAL", {
      x: sealX - 11,
      y: sealY + 3,
      size: 8,
      font: helveticaBold,
      color: deepGold,
    });

    page.drawText("OFFICIAL", {
      x: sealX - 15,
      y: sealY - 7,
      size: 6.5,
      font: helvetica,
      color: navy,
    });

    // Save PDF to Uint8Array/Buffer
    const pdfBytes = await pdfDoc.save();
    const pdfBuffer = Buffer.from(pdfBytes);

    return {
      pdfBuffer,
      qrBuffer,
      verificationUrl,
    };
  }

  /**
   * Helper to write PDF and QR buffers to server filesystem
   */
  static savePdfAndQr(certificateId, pdfBuffer, qrBuffer, uploadBaseDir) {
    const certsDir = path.join(uploadBaseDir, "certificates");
    const qrsDir = path.join(uploadBaseDir, "qrcodes");

    if (!fs.existsSync(certsDir)) {
      fs.mkdirSync(certsDir, { recursive: true });
    }
    if (!fs.existsSync(qrsDir)) {
      fs.mkdirSync(qrsDir, { recursive: true });
    }

    const sanitizedId = certificateId.replace(/[^a-zA-Z0-9-_]/g, "_");
    const pdfFileName = `${sanitizedId}.pdf`;
    const qrFileName = `${sanitizedId}-qr.png`;

    const pdfFilePath = path.join(certsDir, pdfFileName);
    const qrFilePath = path.join(qrsDir, qrFileName);

    fs.writeFileSync(pdfFilePath, pdfBuffer);
    fs.writeFileSync(qrFilePath, qrBuffer);

    return {
      pdfPath: pdfFilePath,
      qrCodePath: qrFilePath,
      pdfRelativeUrl: `/uploads/certificates/${pdfFileName}`,
      qrRelativeUrl: `/uploads/qrcodes/${qrFileName}`,
    };
  }
}

module.exports = PdfService;
