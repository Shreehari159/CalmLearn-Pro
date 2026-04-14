const express = require('express');
const router = express.Router();
const { generateInterview, evaluateInterview } = require('../controllers/interview');
const { protect } = require('../middleware/auth');

router.post('/generate', protect, generateInterview);
router.post('/evaluate', protect, evaluateInterview);

module.exports = router;
