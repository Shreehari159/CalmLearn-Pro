/**
 * chatbot.js Route — AI Tutor with Conversation Memory
 * POST /api/chatbot
 * Body: { message: string, history?: Array, context?: string }
 * Response: { reply: string }
 */

const express = require('express');
const router = express.Router();
const aiTutorService = require('../services/aiTutorService');
const logger = require('../utils/logger');

router.post('/', async (req, res) => {
    const { message, history = [], context = '' } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({ success: false, error: 'Please provide a valid message.' });
    }

    if (message.length > 2000) {
        return res.status(400).json({ success: false, error: 'Message too long (max 2000 characters).' });
    }

    try {
        // Format history for Gemini (expects [{role: 'user'|'model', parts: [{text}]}])
        const formattedHistory = aiTutorService.formatHistory(history);

        const reply = await aiTutorService.askTutor(message.trim(), context, formattedHistory);

        res.json({ success: true, reply });
    } catch (error) {
        logger.error('Chatbot route error:', error.message);
        res.status(500).json({
            success: false,
            reply: "I'm having trouble connecting right now. Please try again in a moment.",
            error: error.message
        });
    }
});

module.exports = router;
