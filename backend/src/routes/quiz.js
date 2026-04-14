const express = require('express');
const router = express.Router();
const { getAllQuizzes, getQuizById, submitQuiz } = require('../controllers/quiz');
const { protect } = require('../middleware/auth');

router.get('/', protect, getAllQuizzes);
router.get('/:id', protect, getQuizById);
router.post('/:id/submit', protect, submitQuiz);

module.exports = router;

