const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const logger = require('../utils/logger');

/**
 * Extracts raw text from a buffer based on mime type or extension
 * @param {Buffer} buffer - The file buffer
 * @param {string} mimeType - The file mime type
 * @param {string} filename - Original filename
 * @returns {Promise<string>}
 */
async function extractText(buffer, mimeType, filename) {
    try {
        if (!buffer || buffer.length === 0) {
            throw new Error('File buffer is empty.');
        }

        let extractedText = '';

        if (mimeType === 'application/pdf') {
            const data = await pdfParse(buffer);
            extractedText = data.text;
        } else if (mimeType === 'text/plain' || mimeType === 'text/markdown' || filename.endsWith('.txt') || filename.endsWith('.md')) {
            extractedText = buffer.toString('utf-8');
        } else if (mimeType.includes('word') || filename.endsWith('.docx')) {
            const result = await mammoth.extractRawText({ buffer });
            extractedText = result.value;
        } else {
            // Fallback for other types or text-based files if possible
            extractedText = buffer.toString('utf-8').slice(0, 50000); 
        }

        if (!extractedText || extractedText.trim().length === 0) {
            throw new Error('Extracted text is empty. Possibly scanned PDF.');
        }

        return extractedText.trim();

    } catch (err) {
        logger.error('File parsing failed: %s', err.message);
        throw new Error(`File parsing failed: ${err.message}`);
    }
}

module.exports = { extractText };
