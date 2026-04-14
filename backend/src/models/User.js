const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    role: {
        type: String,
        enum: ['student', 'mentor', 'admin'],
        default: 'student'
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    learningPlan: {
        weeklyGoals: [String],
        weakTopics: [String]
    },
    xp: {
        type: Number,
        default: 0
    },
    level: {
        type: Number,
        default: 1
    },
    lastAccessedLesson: {
        courseId: { type: mongoose.Schema.ObjectId, ref: 'Course' },
        courseName: String,
        lessonName: String,
        lessonIndex: Number,
        progress: Number
    },
    weeklyChallenge: {
        title: String,
        description: String,
        difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
        xp: Number,
        completed: { type: Boolean, default: false },
        expiryDate: Date
    },
    streak: {
        type: Number,
        default: 0
    },
    membershipTier: {
        type: String,
        enum: ['Normal', 'Pro', 'Elite'],
        default: 'Normal'
    },
    lastLogin: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
