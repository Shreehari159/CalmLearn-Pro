const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const qrcode = require('qrcode');
const logger = require('../utils/logger');

/**
 * Generate a branded Certificate PDF
 */
exports.generateCertificate = async (userData, courseData) => {
    try {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([600, 400]);
        const { width, height } = page.getSize();

        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // Draw background/border
        page.drawRectangle({
            x: 20,
            y: 20,
            width: width - 40,
            height: height - 40,
            borderColor: rgb(0, 0.41, 0.58), // Sea Blue
            borderWidth: 5,
        });

        page.drawText('CERTIFICATE OF COMPLETION', {
            x: 100,
            y: height - 80,
            size: 30,
            font,
            color: rgb(0, 0, 0),
        });

        page.drawText(`This is to certify that ${userData.name}`, {
            x: 150,
            y: height - 150,
            size: 18,
        });

        page.drawText(`has successfully completed the course: ${courseData.title}`, {
            x: 100,
            y: height - 200,
            size: 15,
        });

        // Add QR Code
        const qrCodeDataUrl = await qrcode.toDataURL(`https://calmlearn.pro/verify/${userData.id}`);
        const qrImageBytes = await fetch(qrCodeDataUrl).then((res) => res.arrayBuffer());
        const qrImage = await pdfDoc.embedPng(qrImageBytes);

        page.drawImage(qrImage, {
            x: width - 120,
            y: 50,
            width: 80,
            height: 80,
        });

        const pdfBytes = await pdfDoc.save();
        return pdfBytes;
    } catch (err) {
        logger.error('PDF Generation Error: %s', err.message);
        throw err;
    }
};

/**
 * Generate a Resume PDF summarizing skills and progress
 */
exports.generateResume = async (userData, progressData) => {
    try {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage();
        const { height } = page.getSize();
        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        page.drawText(`${userData.name}'s Learning Resume`, {
            x: 50,
            y: height - 50,
            size: 24,
            font,
        });

        let yPos = height - 100;
        progressData.forEach((item) => {
            page.drawText(`Course: ${item.courseId} - ${item.completionPercentage}% Complete`, {
                x: 50,
                y: yPos,
                size: 14,
            });
            yPos -= 25;
        });

        const pdfBytes = await pdfDoc.save();
        return pdfBytes;
    } catch (err) {
        logger.error('Resume Generation Error: %s', err.message);
        throw err;
    }
};
