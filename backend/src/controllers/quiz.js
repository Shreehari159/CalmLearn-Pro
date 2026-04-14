const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const User = require('../models/User');
const Badge = require('../models/Badge');
const logger = require('../utils/logger');

// @desc    Get all quizzes
// @route   GET /api/quiz
// @access  Private
exports.getAllQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find().select('-questions.correctAnswer');
        res.json({ success: true, count: quizzes.length, data: quizzes });
    } catch (err) {
        logger.error('Error fetching quizzes: %s', err.message);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get single quiz by ID
// @route   GET /api/quiz/:id
// @access  Private
exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ success: false, error: 'Quiz not found' });
        }

        // Return quiz without answers for the client
        const quizForClient = quiz.toObject();
        quizForClient.questions = quizForClient.questions.map(q => {
            const { correctAnswer, ...rest } = q;
            return rest;
        });

        res.json({ success: true, data: quizForClient });
    } catch (err) {
        logger.error('Error fetching quiz: %s', err.message);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Submit quiz attempt
// @route   POST /api/quiz/:id/submit
// @access  Private
exports.submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body;
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ success: false, error: 'Quiz not found' });
        }

        let score = 0;
        quiz.questions.forEach((q, index) => {
            if (answers[index] === q.correctAnswer) {
                score++;
            }
        });

        const percentage = (score / quiz.questions.length) * 100;

        // Update User Progress — safely without requiring a specific courseId
        const today = new Date();

        // Find the most recent progress doc for this user to update quiz stats
        let progress = await Progress.findOne({ user: req.user.id }).sort({ lastActivity: -1 });
        
        if (!progress) {
            // For new users with no progress, skip the quiz analytics update gracefully
            logger.info('No progress doc found for user, skipping quiz analytics update.');
        } else {
            const totalQuizzes = (progress.quizzesCompleted || 0) + 1;
            const currentAvg = progress.quizAverage || 0;
            progress.quizAverage = ((currentAvg * (totalQuizzes - 1)) + percentage) / totalQuizzes;
            progress.quizzesCompleted = totalQuizzes;

            // Streak & Activity Logic
            const lastActive = progress.lastActivity ? new Date(progress.lastActivity) : new Date(0);

            if (!progress.activityLog) progress.activityLog = [];
            const alreadyLogged = progress.activityLog.some(d => new Date(d).toDateString() === today.toDateString());
            if (!alreadyLogged) {
                progress.activityLog.push(today);
            }

            const isSameDay = today.toDateString() === lastActive.toDateString();
            if (!isSameDay) {
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                if (lastActive.toDateString() === yesterday.toDateString()) {
                    progress.streak = (progress.streak || 0) + 1;
                } else {
                    progress.streak = 1;
                }
            }

            progress.lastActivity = today;

            if (!progress.completedTopics) progress.completedTopics = [];
            if (quiz.topic && !progress.completedTopics.includes(quiz.topic)) {
                progress.completedTopics.push(quiz.topic);
            }

            await progress.save();
        }


        // Check for Badge Unlocks
        const unlockedBadges = [];

        // Example Badge Logic (Ensure Badge model exists and works)
        if (percentage >= 80) {
            const badge = await Badge.findOne({ name: 'Quiz Master' });
            if (badge && !badge.usersEarned.includes(req.user.id)) {
                badge.usersEarned.push(req.user.id);
                await badge.save();
                unlockedBadges.push(badge);
            }
        }

        res.json({
            success: true,
            score,
            percentage,
            unlockedBadges
        });

    } catch (err) {
        logger.error('Quiz Submission Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

