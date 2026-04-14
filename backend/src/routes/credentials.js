const express = require('express');
const router = express.Router();
const { getCertificate, getResume } = require('../controllers/credentials');
const { protect } = require('../middleware/auth');

router.get('/certificate/:courseId', protect, getCertificate);
router.get('/resume', protect, getResume);

module.exports = router;
