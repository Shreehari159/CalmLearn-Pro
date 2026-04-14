const { Post, Comment } = require('../models/Community');
const logger = require('../utils/logger');

// @desc    Get all posts
// @route   GET /api/community
exports.getPosts = async (req, res) => {
    try {
        const { sort, tag, page = 1, limit = 10 } = req.query;
        let query = {};

        if (tag) {
            query.tags = tag;
        }

        let sortQuery = { createdAt: -1 };
        if (sort === 'trending') sortQuery = { trendingScore: -1, createdAt: -1 };
        if (sort === 'voted') sortQuery = { votes: -1, createdAt: -1 };

        const posts = await Post.find(query)
            .sort(sortQuery)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate('author', 'name role');

        const count = await Post.countDocuments(query);

        res.json({
            success: true,
            data: posts,
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (err) {
        logger.error('Get Posts Error: %s', err.message);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Create a post
// @route   POST /api/community
exports.createPost = async (req, res) => {
    try {
        const title = req.body.title?.trim();
        const content = req.body.content?.trim();
        const { tags } = req.body;

        if (!title || title.length < 3) {
            return res.status(400).json({ success: false, error: 'Title too short (minimum 3 characters)' });
        }

        // Strip HTML tags to check plain-text length
        const stripHtml = (html) => {
            return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
        };
        const plainContent = stripHtml(content || '');

        if (!plainContent || plainContent.length < 5) {
            return res.status(400).json({ success: false, error: 'Content too short (minimum 5 characters)' });
        }

        const post = await Post.create({
            title,
            content,
            tags,
            author: req.user.id
        });

        const populatedPost = await Post.findById(post._id).populate('author', 'name role');

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to('community_room').emit('new_post', populatedPost);
        }

        res.status(201).json({ success: true, data: populatedPost });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Vote on a post
// @route   POST /api/community/vote/:id
exports.votePost = async (req, res) => {
    try {
        const { direction } = req.body; // 'up' or 'down'
        const post = await Post.findById(req.params.id);

        if (!post) return res.status(404).json({ success: false, error: 'Post not found' });

        // Remove from both first to toggle easily
        post.upvoters = post.upvoters.filter(id => id.toString() !== req.user.id);
        post.downvoters = post.downvoters.filter(id => id.toString() !== req.user.id);

        if (direction === 'up') {
            post.upvoters.push(req.user.id);
        } else if (direction === 'down') {
            post.downvoters.push(req.user.id);
        }

        post.votes = post.upvoters.length - post.downvoters.length;
        post.trendingScore = post.votes + (post.upvoters.length * 0.5); // Simple trending algorithm

        await post.save();
        res.json({ success: true, data: { votes: post.votes, upvoted: direction === 'up', downvoted: direction === 'down' } });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get comments for a post
// @route   GET /api/community/comments/:postId
exports.getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ postId: req.params.postId })
            .sort({ createdAt: 1 })
            .populate('author', 'name role');
        res.json({ success: true, data: comments });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Add a comment
// @route   POST /api/community/comments/:postId
exports.addComment = async (req, res) => {
    try {
        const { content, parentComment } = req.body;
        const comment = await Comment.create({
            postId: req.params.postId,
            content,
            author: req.user.id,
            parentComment: parentComment || null
        });

        const populatedComment = await Comment.findById(comment._id).populate('author', 'name role');
        res.status(201).json({ success: true, data: populatedComment });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
