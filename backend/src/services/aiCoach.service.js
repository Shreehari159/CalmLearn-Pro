const Progress = require('../models/Progress');
const User = require('../models/User');

/**
 * Analyzes user consistency and generates motivational insights
 * @param {string} userId 
 */
exports.generateCoachInsights = async (userId) => {
    const user = await User.findById(userId);
    const progress = await Progress.find({ user: userId }).sort({ lastActivity: -1 });

    if (!progress || progress.length === 0) {
        return "You haven't started your learning journey yet. Let's pick a topic and dive in!";
    }

    const latest = progress[0];
    const streak = user.streak || 0;

    // Logic for consistency
    if (streak > 5) {
        return `Exceptional work! Your ${streak}-day streak is inspiring. Keep that momentum going!`;
    }

    if (latest.studyHours < 1) {
        return "You studied only a little while recently. Try to aim for at least 1 hour today to stay on track.";
    }

    if (user.learningPlan && user.learningPlan.weakTopics && user.learningPlan.weakTopics.length > 0) {
        const weakTopic = user.learningPlan.weakTopics[0];
        return `You're doing great! Don't forget to practice ${weakTopic} today to strengthen your foundation.`;
    }

    return "Consistency is the key to mastery. You're making progress every day!";
};
