const pdfService = require('../services/pdfGenerator.service');
const User = require('../models/User');
const Progress = require('../models/Progress');
const logger = require('../utils/logger');

// @desc    Download Certificate
// @route   GET /api/credentials/certificate/:courseId
// @access  Private
exports.getCertificate = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const progress = await Progress.findOne({ user: req.user.id, courseId: req.params.courseId });

        if (!progress || progress.completionPercentage < 100) {
            return res.status(400).json({ success: false, error: 'Course not completed' });
        }

        const pdfBytes = await pdfService.generateCertificate(user, { title: req.params.courseId });

        res.contentType('application/pdf');
        res.send(Buffer.from(pdfBytes));
    } catch (err) {
        logger.error('Certificate Download Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Failed to generate certificate' });
    }
};

// @desc    Download Resume
// @route   GET /api/credentials/resume
// @access  Private
exports.getResume = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const progress = await Progress.find({ user: req.user.id });

        const pdfBytes = await pdfService.generateResume(user, progress);

        res.contentType('application/pdf');
        res.send(Buffer.from(pdfBytes));
    } catch (err) {
        logger.error('Resume Download Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Failed to generate resume' });
    }
};
