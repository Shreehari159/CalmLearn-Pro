const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
    title: String,
    videoId: String,
    thumbnail: String,
    duration: String, // e.g., '10:05' or YouTube format
    content: String, // URL or text
    videoUrl: String
});

const ModuleSchema = new mongoose.Schema({
    title: String,
    lessons: [LessonSchema],
    notes: { type: String }, // AI generated markdown notes for the module
    quiz: [{
        question: String,
        options: [String],
        correctAnswer: Number,
        explanation: String
    }] // AI generated practice quiz
});

const CourseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    summary: { type: String }, // AI generated high-level summary
    aiGenerated: { type: Boolean, default: false }, // Flag for Notion AI style courses
    instructor: { type: String },
    playlistId: { type: String }, // Made optional as auto-builds might not have one
    videos: [LessonSchema], // Allow standalone videos or use modules
    modules: [ModuleSchema],
    tags: [String],
    category: { type: String },
    type: {
        type: String,
        enum: ['Short Course', 'Course', 'Professional Certificate'],
        default: 'Course'
    },
    thumbnail: { type: String },
    topics: [String],
    requiredTier: {
        type: String,
        enum: ['Normal', 'Pro', 'Elite'],
        default: 'Normal'
    },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', CourseSchema);
