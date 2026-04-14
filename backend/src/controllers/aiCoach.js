const aiCoachService = require('../services/aiCoach.service');
const logger = require('../utils/logger');

// @desc    Get AI Coach insights
// @route   GET /api/ai-coach/insight
// @access  Private
exports.getInsight = async (req, res) => {
    try {
        const insight = await aiCoachService.generateCoachInsights(req.user.id);
        res.status(200).json({
            success: true,
            data: insight
        });
    } catch (err) {
        logger.error('AI Coach Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Failed to generate coach insight' });
    }
};
