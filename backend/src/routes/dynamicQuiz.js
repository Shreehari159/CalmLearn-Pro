/**
 * Dynamic Quiz Route
 * GET /api/dynamic-quiz
 * Query params:
 *   - category (optional): programming, general, science, etc.
 *   - difficulty (optional): easy | medium | hard
 *   - limit (optional): number of questions, default 5, max 20
 *
 * Fetches fresh questions from The Trivia API every time.
 */

const express = require('express');
const router = express.Router();
const quizService = require('../services/quizService');
const logger = require('../utils/logger');

router.get('/', async (req, res) => {
    try {
        const { category = '', difficulty = '', limit = '5' } = req.query;
        const parsedLimit = Math.min(parseInt(limit, 10) || 5, 20);

        const questions = await quizService.fetchDynamicQuestions({
            category,
            difficulty,
            limit: parsedLimit
        });

        res.json({
            success: true,
            count: questions.length,
            data: questions
        });
    } catch (error) {
        logger.error('Dynamic quiz route error:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch quiz questions. Please try again.'
        });
    }
});

module.exports = router;
