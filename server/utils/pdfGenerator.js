const PDFDocument = require('pdfkit');

const generateCertificatePDF = (certificateData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
        margin: 40,
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Outer Decorative Border
      doc
        .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
        .lineWidth(3)
        .strokeColor('#4F46E5');

      doc
        .rect(26, 26, doc.page.width - 52, doc.page.height - 52)
        .lineWidth(1)
        .strokeColor('#818CF8');

      // Title Banner
      doc
        .fillColor('#312E81')
        .fontSize(32)
        .font('Helvetica-Bold')
        .text('VOLUNTEER360', 0, 70, { align: 'center' });

      doc
        .fillColor('#4F46E5')
        .fontSize(18)
        .font('Helvetica-Bold')
        .text('CERTIFICATE OF APPRECIATION', 0, 115, { align: 'center' });

      doc
        .moveDown(1.5)
        .fillColor('#4B5563')
        .fontSize(14)
        .font('Helvetica')
        .text('This certificate is proudly presented to', { align: 'center' });

      // Volunteer Name
      doc
        .moveDown(0.8)
        .fillColor('#1E1B4B')
        .fontSize(28)
        .font('Helvetica-Bold')
        .text(certificateData.volunteerName || 'Valued Volunteer', { align: 'center' });

      doc
        .moveDown(0.8)
        .fillColor('#4B5563')
        .fontSize(13)
        .font('Helvetica')
        .text(
          `For extraordinary dedication and outstanding volunteer contribution to`,
          { align: 'center' }
        );

      // Event Title
      doc
        .moveDown(0.5)
        .fillColor('#4F46E5')
        .fontSize(20)
        .font('Helvetica-Bold')
        .text(`"${certificateData.eventTitle}"`, { align: 'center' });

      // Hours & Organization
      doc
        .moveDown(0.8)
        .fillColor('#374151')
        .fontSize(13)
        .font('Helvetica')
        .text(
          `Organized by ${certificateData.organizationName || 'Volunteer360 Partner'} | Earned ${certificateData.hoursEarned || 4} Volunteer Hours`,
          { align: 'center' }
        );

      // Footer Details: Date and Certificate ID
      const yPos = doc.page.height - 130;

      doc
        .strokeColor('#E5E7EB')
        .lineWidth(1)
        .moveTo(60, yPos)
        .lineTo(doc.page.width - 60, yPos)
        .stroke();

      const issueDateStr = certificateData.issueDate
        ? new Date(certificateData.issueDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : new Date().toLocaleDateString('en-US');

      doc
        .fillColor('#6B7280')
        .fontSize(10)
        .font('Helvetica')
        .text(`Certificate ID: ${certificateData.certificateId || 'V360-CERT-000'}`, 60, yPos + 15);

      doc
        .fillColor('#6B7280')
        .fontSize(10)
        .font('Helvetica')
        .text(`Issued On: ${issueDateStr}`, doc.page.width - 240, yPos + 15, { width: 180, align: 'right' });

      doc
        .fillColor('#10B981')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('✓ Digitally Verified by Volunteer360', 0, yPos + 35, { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generateCertificatePDF };
