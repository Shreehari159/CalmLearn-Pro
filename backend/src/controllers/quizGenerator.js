const openaiService = require('../services/openai.service');
const Quiz = require('../models/Quiz');
const logger = require('../utils/logger');

// @desc    Generate AI Quiz
// @route   POST /api/quiz-gen/generate
// @access  Private
exports.generateAIQuiz = async (req, res) => {
    try {
        const { topic, difficulty } = req.body;

        const questions = await openaiService.generateQuestions(topic, difficulty);

        const quiz = await Quiz.create({
            title: `AI Generated: ${topic}`,
            topic,
            difficulty: difficulty || 'intermediate',
            questions
        });

        res.status(201).json({
            success: true,
            data: quiz
        });
    } catch (err) {
        logger.error('Quiz Gen Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Failed to generate quiz' });
    }
};
