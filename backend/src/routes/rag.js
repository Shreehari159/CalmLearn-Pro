const express = require('express');
const router = express.Router();
const multer = require('multer');
const ragController = require('../controllers/ragController');

// Configure multer for memory storage so pdf-parse can process fileBuffer
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// POST /upload - Ingest PDF/Text context
router.post('/upload', upload.single('document'), ragController.uploadContext);

// POST /ask - Query chatbot
router.post('/ask', ragController.askChatbot);

module.exports = router;
