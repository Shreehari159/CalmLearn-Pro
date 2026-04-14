const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    courseId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Course',
        required: true
    },
    completedVideos: {
        type: [String], // Array of videoIds
        default: []
    },
    completionPercentage: {
        type: Number,
        default: 0
    },
    studyHours: {
        type: Number,
        default: 0
    },
    quizAverage: {
        type: Number,
        default: 0
    },
    quizzesCompleted: {
        type: Number,
        default: 0
    },
    lastActivity: {
        type: Date,
        default: Date.now
    },
    activityLog: {
        type: [Date],
        default: []
    },
    streak: {
        type: Number,
        default: 0
    },
    completedTopics: {
        type: [String],
        default: []
    }
});


module.exports = mongoose.model('Progress', ProgressSchema);
