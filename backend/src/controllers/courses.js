const Course = require('../models/Course');
const User = require('../models/User');
const youtubeService = require('../services/youtubeService');
const courseBuilderService = require('../services/courseBuilderService');

// @desc    Get all courses
// @route   GET /api/courses
exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find();
        res.json({ success: true, data: courses });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get single course
// @route   GET /api/courses/:id
exports.getCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ success: false, error: 'Course not found' });
        res.json({ success: true, data: course });
    } catch (err) {
        res.status(404).json({ success: false, error: 'Course not found' });
    }
};

// @desc    Search courses in MongoDB
// @route   GET /api/courses/search
exports.searchCourses = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ success: false, error: 'Please provide a search query' });
        }

        const courses = await Course.find({
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { tags: { $regex: q, $options: 'i' } }
            ]
        });

        res.json({ success: true, data: courses });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Import a YouTube playlist as a course
// @route   POST /api/courses/import-playlist
exports.importPlaylist = async (req, res) => {
    try {
        const { playlistId, title, description, instructor, level, tags } = req.body;

        if (!playlistId) {
            return res.status(400).json({ success: false, error: 'Please provide a playlistId' });
        }

        // Check if course already exists
        let course = await Course.findOne({ playlistId });
        if (course) {
            return res.status(400).json({ success: false, error: 'Course with this playlist already exists' });
        }

        // Fetch videos from YouTube
        const ytVideos = await youtubeService.getPlaylistVideos(playlistId);

        if (!ytVideos || ytVideos.length === 0) {
            return res.status(400).json({ success: false, error: 'No videos found in the playlist' });
        }

        // Create course
        course = await Course.create({
            title: title || ytVideos[0].title, // Use title from body or first video
            description: description || 'Imported from YouTube',
            instructor: instructor || 'YouTube Instructor',
            playlistId,
            thumbnail: ytVideos[0].thumbnail,
            level: level || 'Beginner',
            tags: tags || [],
            videos: ytVideos.map(v => ({
                title: v.title,
                videoId: v.videoId,
                thumbnail: v.thumbnail,
                duration: '0:00' // YouTube API v3 search/playlistItems doesn't provide duration by default, would need separate calls
            }))
        });

        res.status(201).json({ success: true, data: course });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Seed some initial courses (Internal/Admin only, but used for demo here)
exports.seedCourses = async (req, res) => {
    try {
        const courses = [
            {
                title: "Generative AI Fundamentals",
                description: "Understand the core principles of Large Language Models (LLMs) and how to leverage them for rapid automation.",
                type: "Short Course",
                category: "AI",
                level: "Beginner",
                thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800",
                topics: ["GenAI", "LLMs", "Prompt Engineering"],
                requiredTier: "Normal",
                modules: [
                    {
                        title: "Mission Core",
                        lessons: [
                            { title: "Introduction to LLMs", content: "Executive overview of transformer architectures.", videoUrl: "https://www.youtube.com/watch?v=zjkBMFhNj_g", duration: 10 },
                            { title: "Prompt Protocols", content: "Mastering the syntax of instruction tuning.", videoUrl: "https://www.youtube.com/watch?v=v2gD8BHOaX4", duration: 15 }
                        ]
                    }
                ]
            },
            {
                title: "RAG Protocol: Advanced Architectures",
                description: "Synchronize external data sources with LLMs using Retrieval Augmented Generation for verified outputs.",
                type: "Course",
                category: "AI",
                level: "Intermediate",
                thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4628c9757?auto=format&fit=crop&q=80&w=800",
                topics: ["RAG", "Vector Databases", "Embeddings"],
                requiredTier: "Pro",
                modules: [
                    {
                        title: "Data Ingestion",
                        lessons: [
                            { title: "Vectorization Logic", content: "Converting raw data into neural embeddings.", videoUrl: "https://www.youtube.com/watch?v=y7XmI-6Xp2Y", duration: 20 },
                            { title: "Retrieval Optimization", content: "Fine-tuning query latency and recall.", videoUrl: "https://www.youtube.com/watch?v=Xh0mG2Xk_tM", duration: 25 }
                        ]
                    }
                ]
            },
            {
                title: "Autonomous Agent Orchestration",
                description: "Build multi-agent swarms that execute complex reasoning tasks with 100% autonomy.",
                type: "Professional Certificate",
                category: "AI",
                level: "Advanced",
                thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800",
                topics: ["Agents", "CrewAI", "Task Decomposition"],
                requiredTier: "Elite",
                modules: [
                    {
                        title: "Agent Design",
                        lessons: [
                            { title: "Neural Reasoning Steps", content: "How agents decompose objectives into atomic tasks.", videoUrl: "https://www.youtube.com/watch?v=F8NKVhkZZWI", duration: 30 },
                            { title: "Inter-Agent Protocol", content: "Communicating tactical data across swarms.", videoUrl: "https://www.youtube.com/watch?v=S0T0eE5fX-Q", duration: 45 }
                        ]
                    }
                ]
            }
        ];

        await Course.deleteMany();
        await Course.insertMany(courses);
        res.json({ success: true, message: 'Courses seeded' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Auto build a course from a topic using YouTube
// @route   POST /api/courses/auto-build
exports.autoBuildCourse = async (req, res) => {
    try {
        const { topic, level } = req.body;
        if (!topic) {
            return res.status(400).json({ success: false, error: 'Please provide a topic to generate' });
        }

        const course = await courseBuilderService.buildCourse(topic, level || 'Beginner');
        res.status(201).json({ success: true, data: course });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
