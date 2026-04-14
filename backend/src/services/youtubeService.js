/**
 * YouTube Service — Enhanced
 * Adds educational video search with duration filtering, caching, and pagination.
 * All existing methods (searchVideos, getVideoDetails, getPlaylistVideos, getChannelVideos) are preserved.
 */

const axios = require('axios');
const NodeCache = require('node-cache');
const logger = require('../utils/logger');

// Cache results for 5 minutes to avoid duplicate API calls
const cache = new NodeCache({ stdTTL: 300 });

/**
 * Parse YouTube ISO 8601 duration (e.g. PT1H24M30S) into total seconds.
 */
function parseDurationToSeconds(iso) {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    const hours = parseInt(match[1] || '0', 10);
    const minutes = parseInt(match[2] || '0', 10);
    const seconds = parseInt(match[3] || '0', 10);
    return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Format seconds into a human-readable duration string (e.g. "1h 24m" or "45m").
 */
function formatDuration(seconds) {
    if (seconds < 60) return `${seconds}s`;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
}

class YouTubeService {
    constructor() {
        this.apiKey = process.env.YOUTUBE_API_KEY;
        this.baseUrl = 'https://www.googleapis.com/youtube/v3';
    }

    // ─────────────────────────────────────────────────────────────────────────
    // NEW: Educational Video Search with Duration Filtering & Caching
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Search for high-quality educational videos for a given topic.
     * Filters out Shorts/very short videos (<3 minutes).
     * Returns structured data with duration.
     *
     * @param {string} query - Search term (e.g. "React JS tutorial")
     * @param {number} maxResults - Max videos per page (default 12)
     * @param {string} pageToken - YouTube pagination token for "load more"
     * @returns {Promise<{ videos: Array, nextPageToken: string|null }>}
     */
    async searchEducationalVideos(query, maxResults = 12, pageToken = '') {
        const cacheKey = `yt_edu:${query}:${maxResults}:${pageToken}`;
        const cached = cache.get(cacheKey);
        if (cached) {
            logger.info(`YouTube cache hit for: "${query}"`);
            return cached;
        }

        try {
            // Step 1: Search for videos — prefer long educational content
            const searchParams = {
                part: 'snippet',
                q: `${query} tutorial course lecture`,
                maxResults: Math.min(maxResults * 3, 40), // fetch even more to account for strict filtering
                type: 'video',
                videoCategoryId: '27', // Education Category
                videoDuration: 'medium', // medium = 4-20min; 'long' = >20min
                relevanceLanguage: 'en',
                safeSearch: 'moderate',
                key: this.apiKey
            };
            if (pageToken) searchParams.pageToken = pageToken;

            const searchRes = await axios.get(`${this.baseUrl}/search`, { params: searchParams });
            const items = searchRes.data.items || [];
            const nextPageToken = searchRes.data.nextPageToken || null;

            if (items.length === 0) {
                return { videos: [], nextPageToken: null };
            }

            // Step 2: Fetch video details (duration) for filtering
            const videoIds = items.map(i => i.id?.videoId).filter(Boolean).join(',');
            const detailsRes = await axios.get(`${this.baseUrl}/videos`, {
                params: {
                    part: 'snippet,contentDetails,statistics',
                    id: videoIds,
                    key: this.apiKey
                }
            });

            const detailsMap = {};
            (detailsRes.data.items || []).forEach(v => {
                detailsMap[v.id] = v;
            });

            // Step 3: Filter and transform results
            const blacklist = ['music', 'song', 'lyrics', 'remix', 'official video', 'audio', 'vlog', 'cover', 'instrumental', 'concert', 'trailer', 'teaser'];
            
            const videos = items
                .map(item => {
                    const vid = detailsMap[item.id?.videoId];
                    if (!vid) return null;

                    const title = (vid.snippet?.title || item.snippet?.title || '').toLowerCase();
                    const channelTitle = (vid.snippet?.channelTitle || item.snippet?.channelTitle || '').toLowerCase();

                    // strict title filtering
                    const isBlacklisted = blacklist.some(word => title.includes(word) || channelTitle.includes(word));
                    if (isBlacklisted) return null;

                    const durationSeconds = parseDurationToSeconds(vid.contentDetails?.duration || '');
                    // Skip Shorts (< 3 minutes = 180 seconds) as per requirements
                    if (durationSeconds < 180) return null;

                    return {
                        videoId: vid.id,
                        title: vid.snippet?.title || item.snippet?.title,
                        description: (vid.snippet?.description || '').slice(0, 200) + (vid.snippet?.description?.length > 200 ? '...' : ''),
                        thumbnail: vid.snippet?.thumbnails?.high?.url || vid.snippet?.thumbnails?.default?.url,
                        channelTitle: vid.snippet?.channelTitle || item.snippet?.channelTitle,
                        duration: formatDuration(durationSeconds),
                        durationSeconds,
                        viewCount: parseInt(vid.statistics?.viewCount || '0', 10),
                        publishedAt: vid.snippet?.publishedAt
                    };
                })
                .filter(Boolean) // remove nulls
                .slice(0, maxResults); // trim to requested count

            const result = { videos, nextPageToken };

            // Cache the result for 5 minutes
            cache.set(cacheKey, result);

            return result;
        } catch (error) {
            logger.error('YouTube Educational Search Error:', error.response?.data || error.message);
            // Return empty results rather than crashing
            return { videos: [], nextPageToken: null, error: 'Failed to fetch YouTube results' };
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // EXISTING METHODS — Preserved unchanged for backward compatibility
    // ─────────────────────────────────────────────────────────────────────────

    async searchVideos(query, maxResults = 10) {
        try {
            const response = await axios.get(`${this.baseUrl}/search`, {
                params: {
                    part: 'snippet',
                    q: query,
                    maxResults,
                    type: 'video',
                    key: this.apiKey
                }
            });

            return response.data.items;
        } catch (error) {
            logger.error('YouTube Search API Error:', error.response?.data || error.message);
            throw new Error('Failed to search YouTube videos');
        }
    }

    async getVideoDetails(videoId) {
        try {
            const response = await axios.get(`${this.baseUrl}/videos`, {
                params: {
                    part: 'snippet,contentDetails',
                    id: videoId,
                    key: this.apiKey
                }
            });

            if (!response.data.items.length) return null;

            const item = response.data.items[0];
            return {
                videoId: item.id,
                title: item.snippet.title,
                description: item.snippet.description,
                thumbnail: item.snippet.thumbnails.high.url,
                duration: item.contentDetails.duration, // YouTube ISO 8601 format
                channelTitle: item.snippet.channelTitle
            };
        } catch (error) {
            logger.error('YouTube Video API Error:', error.response?.data || error.message);
            throw new Error('Failed to fetch video details');
        }
    }

    async getPlaylistVideos(playlistId) {
        try {
            let allVideos = [];
            let nextPageToken = '';

            do {
                const response = await axios.get(`${this.baseUrl}/playlistItems`, {
                    params: {
                        part: 'snippet,contentDetails',
                        playlistId,
                        maxResults: 50,
                        pageToken: nextPageToken,
                        key: this.apiKey
                    }
                });

                const videos = response.data.items.map(item => ({
                    videoId: item.contentDetails.videoId,
                    title: item.snippet.title,
                    thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default.url,
                    position: item.snippet.position
                }));

                allVideos = [...allVideos, ...videos];
                nextPageToken = response.data.nextPageToken;
            } while (nextPageToken);

            return allVideos;
        } catch (error) {
            logger.error('YouTube Playlist API Error:', error.response?.data || error.message);
            throw new Error('Failed to fetch playlist videos');
        }
    }

    async getChannelVideos(channelId, maxResults = 10) {
        try {
            const response = await axios.get(`${this.baseUrl}/search`, {
                params: {
                    part: 'snippet',
                    channelId,
                    maxResults,
                    order: 'date',
                    type: 'video',
                    key: this.apiKey
                }
            });

            return response.data.items.map(item => ({
                videoId: item.id.videoId,
                title: item.snippet.title,
                thumbnail: item.snippet.thumbnails.high.url,
                publishedAt: item.snippet.publishedAt
            }));
        } catch (error) {
            logger.error('YouTube Channel API Error:', error.response?.data || error.message);
            throw new Error('Failed to fetch channel videos');
        }
    }
}

module.exports = new YouTubeService();
