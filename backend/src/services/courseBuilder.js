const axios = require('axios');
const Course = require('../models/Course');
const logger = require('../utils/logger');

async function buildCourse(query) {
    try {
        const response = await axios.get(
            "https://www.googleapis.com/youtube/v3/search",
            {
                params: {
                    part: "snippet",
                    q: query,
                    maxResults: 20,
                    type: "video",
                    key: process.env.YOUTUBE_API_KEY
                }
            }
        );

        const videos = response.data.items;

        if (!videos || videos.length === 0) {
            throw new Error('No videos found for this topic');
        }

        const lessons = videos.map(video => ({
            title: video.snippet.title,
            videoId: video.id.videoId,
            thumbnail: video.snippet.thumbnails.high.url,
            duration: '10:00' // Placeholder, would need videos.list API for actual
        }));

        // Simple grouping logic for now: split into 3 modules
        const moduleSize = Math.ceil(lessons.length / 3);
        const modules = [];

        for (let i = 0; i < lessons.length; i += moduleSize) {
            modules.push({
                title: `Part ${Math.floor(i / moduleSize) + 1}: Core Concepts`,
                lessons: lessons.slice(i, i + moduleSize)
            });
        }

        // Create the course document
        const course = new Course({
            title: `${query} Fundamentals`,
            description: `Auto-generated comprehensive course combining the best YouTube resources on ${query}.`,
            instructor: "AI Curator",
            modules: modules,
            videos: lessons, // Keep flat list for backward compatibility with player
            level: "Beginner",
            tags: [query, "Auto-Generated", "AI"],
            thumbnail: lessons[0].thumbnail,
            category: "Technology",
            type: "Course"
        });

        await course.save();

        return course;
    } catch (error) {
        logger.error('Error building course:', error.response?.data || error.message);
        throw new Error('Failed to auto-build course');
    }
}

module.exports = buildCourse;
