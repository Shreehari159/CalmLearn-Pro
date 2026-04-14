/**
 * YouTube Service (Frontend)
 * Thin proxy to /api/youtube/search
 * Updated to support pagination (page token) and return the full response object.
 */

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Search for educational YouTube videos.
 * @param {string} query - Search query
 * @param {number} limit - Number of results (default 12)
 * @param {string} pageToken - YouTube pagination token for "load more"
 * @returns {Promise<{ data: Array, nextPageToken: string|null }>}
 */
export const searchYouTube = async (query, limit = 12, pageToken = '') => {
    try {
        const params = { q: query, limit };
        if (pageToken) params.pageToken = pageToken;

        const response = await axios.get(`${API_URL}/youtube/search`, { params });

        // New API returns { success, count, nextPageToken, data: [...] }
        // Return the full response so SearchResults.jsx can use nextPageToken
        return response.data;
    } catch (error) {
        console.error('YouTube search error:', error);
        // Return empty result on failure so the UI doesn't crash
        return { data: [], nextPageToken: null };
    }
};
