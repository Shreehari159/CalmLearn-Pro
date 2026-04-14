const openaiService = require('../services/openai.service');
const logger = require('../utils/logger');

// @desc    Generate AI Mock Interview Questions
// @route   POST /api/interview/generate
exports.generateInterview = async (req, res) => {
    try {
        const { domain } = req.body; // Frontend, Backend, DSA, System Design

        const prompt = `Generate 5 technical interview questions for a ${domain} role. Format as a JSON array of objects with 'id', 'question', and 'difficulty'.`;

        // Assuming openaiService has a generic method or I'll implement one
        const response = await openaiService.generateInterviewQuestions(domain);

        res.json({ success: true, data: response });
    } catch (err) {
        logger.error('Interview Gen Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Failed to generate interview' });
    }
};

// @desc    Evaluate Interview Answers
// @route   POST /api/interview/evaluate
exports.evaluateInterview = async (req, res) => {
    try {
        const { domain, answers } = req.body; // Array of { question, answer }

        const feedback = await openaiService.evaluateAnswers(domain, answers);

        res.json({ success: true, data: feedback });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Evaluation failed' });
    }
};
