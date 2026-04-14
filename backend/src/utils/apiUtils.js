/**
 * apiUtils.js
 * Utility functions for API calls, such as retry logic and timeout handling.
 */

const logger = require('./logger');

/**
 * Simple retry wrapper for async functions.
 * @param {Function} fn - The async function to retry.
 * @param {number} retries - Number of retries (default 3).
 * @param {number} delay - Delay between retries in ms (default 1000).
 * @returns {Promise<any>}
 */
exports.retryRequest = async (fn, retries = 3, delay = 1000) => {
    try {
        return await fn();
    } catch (error) {
        if (retries <= 0) throw error;
        
        // Don't retry auth errors (401)
        if (error.status === 401 || (error.response && error.response.status === 401)) {
            throw error;
        }

        logger.warn(`Retrying request... Remaining attempts: ${retries}. Error: ${error.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return exports.retryRequest(fn, retries - 1, delay * 2); // Exponential backoff
    }
};
