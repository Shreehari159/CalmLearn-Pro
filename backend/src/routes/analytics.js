const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const Progress = require('../models/Progress');

router.get('/', protect, async (req, res) => {
    try {
        const results = await QuizResult.find({ user: req.user.id });
        const progress = await Progress.findOne({ user: req.user.id });

        // Bar Chart Data: Recent Quiz Scores
        const barData = results.slice(-5).map(r => r.score);
        const barLabels = results.slice(-5).map(r => r.topic);

        // Activity Log for Heatmap
        const activityLog = (progress && progress.activityLog) ? progress.activityLog : [];


        // Line Chart: Activity (Now using real activity log count per day, or fallback)
        // Simple aggregation for line chart (last 7 days)
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toDateString();
        });

        const lineData = last7Days.map(dateStr => {
            // Count quizzes on that day + if activityLog has that day
            const quizCount = results.filter(r => new Date(r.date).toDateString() === dateStr).length;
            const loginActivity = activityLog.some(d => new Date(d).toDateString() === dateStr) ? 1 : 0;
            return quizCount + loginActivity; // Composite score
        });

        const lineLabels = last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' }));

        res.json({
            bar: { labels: barLabels, data: barData },
            line: { labels: lineLabels, data: lineData },
            activityLog, // Send full log for heatmap
            stats: {
                totalQuizzes: results.length,
                averageScore: progress ? Math.round(progress.quizAverage || 0) : 0,
                streak: progress ? (progress.streak || 0) : 0,
                studyHours: progress ? (progress.studyHours || 0) : 0
            }

        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
