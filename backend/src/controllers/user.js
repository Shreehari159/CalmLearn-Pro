const User = require('../models/User');
const Course = require('../models/Course');
const logger = require('../utils/logger');

// @desc    Get quick access data (Resume Learning & Weekly Challenge)
// @route   GET /api/user/quick-access
exports.getQuickAccess = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        let quickAccess = {
            resumeLearning: user.lastAccessedLesson || null,
            weeklyChallenge: user.weeklyChallenge || null
        };

        // If no weekly challenge, generate one (Mock AI logic)
        if (!quickAccess.weeklyChallenge || new Date() > new Date(quickAccess.weeklyChallenge.expiryDate)) {
            const topics = user.learningPlan.weakTopics.length > 0 ? user.learningPlan.weakTopics : ['JavaScript', 'React'];
            const topic = topics[Math.floor(Math.random() * topics.length)];

            user.weeklyChallenge = {
                title: `Master ${topic}: The Ultimate Challenge`,
                description: `Complete 5 advanced quizzes on ${topic} with a score > 90%.`,
                difficulty: 'advanced',
                xp: 500,
                completed: false,
                expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            };
            await user.save();
            quickAccess.weeklyChallenge = user.weeklyChallenge;
        }

        res.json({ success: true, data: quickAccess });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Update last accessed lesson
// @route   PUT /api/user/resume
exports.updateResume = async (req, res) => {
    try {
        const { courseId, courseName, lessonName, lessonIndex, progress } = req.body;

        const user = await User.findByIdAndUpdate(req.user.id, {
            lastAccessedLesson: {
                courseId,
                courseName,
                lessonName,
                lessonIndex,
                progress
            }
        }, { new: true });

        res.json({ success: true, data: user.lastAccessedLesson });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Update user membership tier
// @route   PUT /api/user/membership
exports.updateMembership = async (req, res) => {
    try {
        const { tier } = req.body;
        if (!['Normal', 'Pro', 'Elite'].includes(tier)) {
            return res.status(400).json({ success: false, error: 'Invalid membership tier' });
        }

        const user = await User.findByIdAndUpdate(req.user.id, {
            membershipTier: tier
        }, { new: true });

        res.json({ success: true, data: { membershipTier: user.membershipTier } });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Complete weekly challenge
// @route   POST /api/user/challenge/complete
exports.completeChallenge = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (user.weeklyChallenge && !user.weeklyChallenge.completed) {
            user.weeklyChallenge.completed = true;
            user.xp += user.weeklyChallenge.xp;

            // Level up logic
            const nextLevelXp = user.level * 1000;
            if (user.xp >= nextLevelXp) {
                user.level += 1;
            }

            await user.save();
            return res.json({ success: true, data: { xp: user.xp, level: user.level } });
        }
        res.status(400).json({ success: false, error: 'Challenge already completed or not found' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
