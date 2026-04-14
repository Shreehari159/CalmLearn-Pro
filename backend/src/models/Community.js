const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title'],
        minlength: [10, 'Title must be at least 10 characters']
    },
    content: {
        type: String,
        required: [true, 'Please add content'],
        minlength: [30, 'Content must be at least 30 characters']
    },
    tags: [String],
    author: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    votes: {
        type: Number,
        default: 0
    },
    upvoters: [{
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    }],
    downvoters: [{
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    }],
    trendingScore: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const CommentSchema = new mongoose.Schema({
    postId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Post',
        required: true
    },
    content: {
        type: String,
        required: [true, 'Please add a comment']
    },
    author: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    parentComment: {
        type: mongoose.Schema.ObjectId,
        ref: 'Comment',
        default: null
    },
    votes: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Post = mongoose.model('Post', PostSchema);
const Comment = mongoose.model('Comment', CommentSchema);

module.exports = { Post, Comment };
