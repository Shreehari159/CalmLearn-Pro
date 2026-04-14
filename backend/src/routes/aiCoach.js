const express = require('express');
const router = express.Router();
const { getInsight } = require('../controllers/aiCoach');
const { protect } = require('../middleware/auth');

router.get('/insight', protect, getInsight);

module.exports = router;
