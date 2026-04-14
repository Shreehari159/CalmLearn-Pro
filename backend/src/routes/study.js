const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const studyEngine = require('../services/studyEngineService');
const aiTutor = require('../services/aiTutorService');
const ragService = require('../services/ragService');
const { extractText } = require('../services/fileProcessor');
const logger = require('../utils/logger');

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

/**
 * @route   POST /api/study/generate
 * @desc    Generate full study set (Guide, Flashcards, Quiz, Concepts) from text or document
 * @access  Private
 */
router.post('/generate', protect, upload.single('file'), async (req, res) => {
    try {
        let { content, title } = req.body;
        let fileBuffer = req.file?.buffer;
        let mimeType = req.file?.mimetype;
        let originalName = req.file?.originalname;

        // Extract text if file provided
        if (req.file) {
            content = await extractText(fileBuffer, mimeType, originalName);
            if (!title) title = originalName.split('.')[0];
            
            // ASYNC INGESTION into RAG Pipeline (Pinecone)
            try {
                logger.info(`Study Lab: Ingesting file "${title}" into RAG pipeline...`);
                await ragService.ingestContent(fileBuffer, mimeType, originalName, title);
            } catch (ragErr) {
                logger.warn(`RAG File Ingestion failed: ${ragErr.message}`);
            }
        } else if (content && content.length >= 50) {
            // Also ingest pasted text into RAG for the Tutor to use
            try {
                const textBuffer = Buffer.from(content);
                logger.info(`Study Lab: Ingesting pasted text "${title}" into RAG pipeline...`);
                await ragService.ingestContent(textBuffer, 'text/plain', `${title || 'pasted-text'}.txt`, title);
            } catch (ragErr) {
                logger.warn(`RAG Text Ingestion failed: ${ragErr.message}`);
            }
        }

        if (!content || content.length < 50) {
            return res.status(400).json({ success: false, error: 'Insufficient content for analysis (min 50 chars).' });
        }

        logger.info(`Study Lab: Generating materials for: ${title || 'Unnamed Asset'}`);
        
        // Use the robust chunked engine
        const materials = await studyEngine.generateStudyMaterial(content);

        res.json({
            success: true,
            title: title || 'Study Set',
            data: materials
        });
    } catch (err) {
        logger.error('Study Generation Failed: %s', err.message);
        res.status(500).json({ success: false, error: err.message || 'AI processing failure.' });
    }
});

/**
 * @route   POST /api/study/tutor
 * @desc    Context-aware AI Tutor for specific study material
 * @access  Private
 */
router.post('/tutor', protect, async (req, res) => {
    const { message, context, history = [] } = req.body;

    if (!message) {
        return res.status(400).json({ success: false, error: 'Message required.' });
    }

    try {
        let effectiveContext = context;

        // If context isn't enough, try searching Pinecone
        if (!effectiveContext || effectiveContext.length < 100) {
            logger.info(`Tutor: Context weak, searching RAG for "${message.slice(0, 30)}..."`);
            const retrieved = await ragService.retrieveContext(message, 5);
            if (retrieved) effectiveContext = retrieved;
        }

        // Use aiTutorService with context and memory
        const formattedHistory = aiTutor.formatHistory(history);
        const reply = await aiTutor.askTutor(message, effectiveContext, formattedHistory);
        
        res.json({ success: true, reply });
    } catch (err) {
        logger.error('Study Tutor failed: %s', err.message);
        res.status(500).json({ success: false, error: 'Tutor connection failed.' });
    }
});

module.exports = router;

