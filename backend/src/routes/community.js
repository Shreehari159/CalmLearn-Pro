const express = require('express');
const router = express.Router();
const {
    getPosts,
    createPost,
    votePost,
    getComments,
    addComment
} = require('../controllers/community');
const { protect } = require('../middleware/auth');

router.route('/')
    .get(getPosts)
    .post(protect, createPost);

router.post('/vote/:id', protect, votePost);

router.route('/comments/:postId')
    .get(getComments)
    .post(protect, addComment);

module.exports = router;
