const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');

// Curated Fallback Data (Expanded)
const curatedTopics = {
    "react": [
        { title: "React JS Crash Course 2023", videoId: "w7ejDZ8SWv8", thumbnail: "https://img.youtube.com/vi/w7ejDZ8SWv8/hqdefault.jpg" },
        { title: "Learn React In 30 Minutes", videoId: "hQAHSlTtcmY", thumbnail: "https://img.youtube.com/vi/hQAHSlTtcmY/hqdefault.jpg" }
    ],
    "mern": [
        { title: "MERN Stack Tutorial", videoId: "7CqJlxBYjZFM", thumbnail: "https://img.youtube.com/vi/7CqJlxBYjZFM/hqdefault.jpg" }
    ],
    "javascript": [
        { title: "JavaScript in 100 Seconds", videoId: "DHjqpvDnNGE", thumbnail: "https://img.youtube.com/vi/DHjqpvDnNGE/hqdefault.jpg" }
    ],
    "node": [
        { title: "Node.js Tutorial for Beginners", videoId: "TlB_eWDSMt4", thumbnail: "https://img.youtube.com/vi/TlB_eWDSMt4/hqdefault.jpg" }
    ],
    "default": [
        { title: "Learn to Code - FREE", videoId: "zOjov-2OZ0E", thumbnail: "https://img.youtube.com/vi/zOjov-2OZ0E/hqdefault.jpg" },
        { title: "Computer Science for Everyone", videoId: "TpI28GqH", thumbnail: "https://img.youtube.com/vi/TpI28GqH/hqdefault.jpg" }
    ]
};

// Search for a topic
router.get('/search/:topic', protect, async (req, res) => {
    const rawTopic = req.params.topic;
    const topic = rawTopic.toLowerCase().trim();
    const youtubeKey = process.env.YOUTUBE_API_KEY;

    let videos = [];
    let wikiSummary = "";

    // Wikipedia Fallback / API
    try {
        const wikiRes = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${rawTopic}`);
        wikiSummary = wikiRes.data.extract;
    } catch (err) {
        wikiSummary = `Detailed information about ${rawTopic} is currently unavailable. Try searching for related terms like 'Programming' or 'Web Development'.`;
    }

    // YouTube API Logic with Filters
    if (youtubeKey) {
        try {
            const query = `${topic} tutorial programming`;
            const ytRes = await axios.get(`https://www.googleapis.com/youtube/v3/search`, {
                params: {
                    part: 'snippet',
                    maxResults: 8, // Fetch more to filter later
                    q: query,
                    type: 'video',
                    videoDuration: 'medium', // Avoid shorts, get actual content
                    relevanceLanguage: 'en',
                    safeSearch: 'moderate',
                    key: youtubeKey
                }
            });

            // Backend Filtering for Relevance
            videos = ytRes.data.items.filter(item => {
                const title = item.snippet.title.toLowerCase();
                const desc = item.snippet.description.toLowerCase();
                const keywords = topic.split(' ');
                // Check if at least one keyword is present in title or description
                return keywords.some(k => title.includes(k) || desc.includes(k));
            }).map(item => ({
                title: item.snippet.title,
                videoId: item.id.videoId,
                thumbnail: item.snippet.thumbnails.high.url
            })).slice(0, 4); // Limit to top 4 relevant

        } catch (err) {
            console.error("YouTube API Error (Using Fallback):", err.message);
        }
    }

    // Fallback if API failed or no results found
    if (videos.length === 0) {
        // Find best match in curated topics
        const matchedKey = Object.keys(curatedTopics).find(k => topic.includes(k));
        videos = matchedKey ? curatedTopics[matchedKey] : curatedTopics['default'];
    }

    res.json({
        topic: rawTopic,
        summary: wikiSummary,
        videos
    });
});

module.exports = router;
