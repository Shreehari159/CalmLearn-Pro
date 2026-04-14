const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Progress = require('../models/Progress');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Get Overall Progress
router.get('/', protect, async (req, res) => {
    try {
        const progress = await Progress.find({ user: req.user.id });
        res.json(progress);
    } catch (err) {
        logger.error('Progress GET Error: %s', err.message);
        res.status(500).send('Server Error');
    }
});

// Get Course-Specific Progress
router.get('/:courseId', protect, async (req, res) => {
    try {
        // Validate courseId is a valid ObjectId before querying
        if (!mongoose.Types.ObjectId.isValid(req.params.courseId)) {
            return res.status(400).json({ error: 'Invalid courseId format.' });
        }

        let progress = await Progress.findOne({ user: req.user.id, courseId: req.params.courseId });
        if (!progress) {
            progress = await Progress.create({
                user: req.user.id,
                courseId: req.params.courseId
            });
        }
        res.json(progress);
    } catch (err) {
        logger.error('Progress GET by courseId Error: %s', err.message);
        res.status(500).send('Server Error');
    }
});

// Mark Video as Completed
router.post('/complete-video', protect, async (req, res) => {
    const { courseId, videoId } = req.body;

    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({ error: 'Valid courseId is required.' });
    }
    if (!videoId) {
        return res.status(400).json({ error: 'videoId is required.' });
    }

    try {
        const progress = await Progress.findOneAndUpdate(
            { user: req.user.id, courseId },
            { $addToSet: { completedVideos: videoId }, $set: { lastActivity: Date.now() } },
            { new: true, upsert: true }
        );
        res.json(progress);
    } catch (err) {
        logger.error('Progress complete-video Error: %s', err.message);
        res.status(500).send('Server Error');
    }
});

// Update Study Hours (general activity - no courseId required)
router.post('/hours', protect, async (req, res) => {
    const { hours } = req.body;
    if (!hours || isNaN(hours)) {
        return res.status(400).json({ error: 'Valid hours value required.' });
    }
    try {
        // Use the user's first progress doc or create a summary doc
        // Use updateMany to add to all user progress docs
        await Progress.updateMany(
            { user: req.user.id },
            { $inc: { studyHours: hours }, $set: { lastActivity: Date.now() } }
        );
        res.json({ success: true, message: `Logged ${hours} study hours.` });
    } catch (err) {
        logger.error('Progress hours Error: %s', err.message);
        res.status(500).send('Server Error');
    }
});

// Log activity (e.g., from Focus Mode timer) - gracefully handles no courseId
router.post('/activity', protect, async (req, res) => {
    const { hours, type, courseId } = req.body;
    try {
        const query = { user: req.user.id };
        // Only filter by courseId if provided and valid
        if (courseId && mongoose.Types.ObjectId.isValid(courseId)) {
            query.courseId = courseId;
        }

        const result = await Progress.updateMany(
            query,
            { $inc: { studyHours: hours || 0 }, $set: { lastActivity: Date.now() } }
        );

        if (result.modifiedCount === 0) {
            // No existing progress docs, just return success silently
            return res.json({ success: true, message: 'Activity logged (no matching progress found).' });
        }

        res.json({ success: true, message: `Activity [${type}] logged.` });
    } catch (err) {
        logger.error('Progress activity Error: %s', err.message);
        res.status(500).json({ error: 'Failed to log activity.' });
    }
});

module.exports = router;
