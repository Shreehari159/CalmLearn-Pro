const express = require('express');
const router = express.Router();
const { generateAIQuiz } = require('../controllers/quizGenerator');
const { protect } = require('../middleware/auth');

router.post('/generate', protect, generateAIQuiz);

module.exports = router;
