const youtubeService = require('../services/youtubeService');

// @desc    Search YouTube educational videos with duration filtering and pagination
// @route   GET /api/youtube/search?q=query&limit=12&pageToken=...
// @access  Public
exports.searchYouTube = async (req, res) => {
    try {
        const { q, limit = '12', pageToken = '' } = req.query;
        if (!q) {
            return res.status(400).json({ success: false, error: 'Please provide a search query' });
        }

        const parsedLimit = Math.min(parseInt(limit, 10) || 12, 25);

        // Use the new educational search that filters Shorts and returns duration info
        const result = await youtubeService.searchEducationalVideos(q, parsedLimit, pageToken);

        res.json({
            success: true,
            count: result.videos.length,
            nextPageToken: result.nextPageToken,
            data: result.videos
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
