const User = require('../models/User');
const Progress = require('../models/Progress');
const logger = require('../utils/logger');

/**
 * AI Service to analyze user progress and generate learning plans
 */
exports.generateLearningPlan = async (userId) => {
    try {
        const user = await User.findById(userId);
        const progress = await Progress.find({ user: userId });

        if (!user) return null;

        // Analyze weak topics from quiz results (placeholder logic for now)
        // In a real scenario, this would call OpenAI or use a more complex heuristic
        const weakTopics = [];
        let recommendation = "";

        const avgQuizScore = progress.reduce((acc, curr) => acc + curr.quizAverage, 0) / (progress.length || 1);

        if (avgQuizScore < 70) {
            recommendation = "Your quiz scores are lower than average. Focus on reviewing the foundational concepts before moving to advanced topics.";
        } else {
            recommendation = "You're doing great! Keep up the consistency to reach your weekly goals.";
        }

        // Update user's learning plan in DB
        user.learningPlan.weakTopics = weakTopics;
        await user.save();

        return {
            recommendation,
            weakTopics,
            weeklyGoals: user.learningPlan.weeklyGoals
        };
    } catch (err) {
        logger.error('AI Strategy Error: %s', err.message);
        throw err;
    }
};
