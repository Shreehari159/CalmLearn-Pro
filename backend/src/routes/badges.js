const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Badge = require('../models/Badge');

router.get('/', protect, async (req, res) => {
    try {
        const badges = await Badge.find({ usersEarned: req.user.id });
        res.json(badges);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
