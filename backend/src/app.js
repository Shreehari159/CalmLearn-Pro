const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

const authRoutes = require('./routes/auth');
const aiCoachRoutes = require('./routes/aiCoach');
const quizGenRoutes = require('./routes/quizGenerator');
const communityRoutes = require('./routes/community');
const credentialsRoutes = require('./routes/credentials');
const progressRoutes = require('./routes/progress');
const analyticsRoutes = require('./routes/analytics');
const badgesRoutes = require('./routes/badges');
const quizRoutes = require('./routes/quiz');
const learningRoutes = require('./routes/learning');
const userRoutes = require('./routes/user');
const interviewRoutes = require('./routes/interview');
const coursesRoutes = require('./routes/courses');
const chatRoutes = require('./routes/chat');
const youtubeRoutes = require('./routes/youtube');
const chatbotRoutes = require('./routes/chatbot');
const dynamicQuizRoutes = require('./routes/dynamicQuiz');
const studyRoutes = require('./routes/study');
const ragRoutes = require('./routes/rag');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai-coach', aiCoachRoutes);
app.use('/api/quiz-gen', quizGenRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/credentials', credentialsRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/badges', badgesRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/user', userRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/chatbot', chatbotRoutes); // Gemini AI learning assistant
app.use('/api/dynamic-quiz', dynamicQuizRoutes); // Dynamic trivia quiz
app.use('/api/study', studyRoutes); // AI Study Material Generator
app.use('/api/rag', ragRoutes); // RAG Custom Chatbot

// Status Route
app.get('/', (req, res) => {
    res.json({ success: true, message: 'CalmLearn API Operational', version: '1.0.0', timestamp: new Date() });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    logger.error(err.stack);
    res.status(500).send({ success: false, error: 'Something went wrong!' });
});

module.exports = app;
