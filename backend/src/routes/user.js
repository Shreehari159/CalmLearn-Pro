const express = require('express');
const router = express.Router();
const { getQuickAccess, updateResume, completeChallenge, updateMembership } = require('../controllers/user');
const { protect } = require('../middleware/auth');

router.get('/quick-access', protect, getQuickAccess);
router.put('/resume', protect, updateResume);
router.put('/membership', protect, updateMembership);
router.post('/challenge/complete', protect, completeChallenge);

module.exports = router;
