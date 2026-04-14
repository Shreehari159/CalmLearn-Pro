/**
 * aiStudyGenerator.js
 * Uses Gemini AI to generate study materials (Study Guide, Flashcards, Quiz) 
 * from provided text content.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const NodeCache = require('node-cache');
const crypto = require('crypto');
const logger = require('../utils/logger');

const cache = new NodeCache({ stdTTL: 300 }); // 5 minute TTL

let genAI = null;
let model = null;

const initModel = () => {
    if (model) return model;
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured in environment variables.');
    }
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
    return model;
};

/**
 * Generate a complete study set from text.
 * @param {string} content - The text content to analyze
 * @returns {Promise<{ studyGuide: string, flashcards: Array, questions: Array }>}
 */
exports.generateStudyMaterials = async (content) => {
    // Check cache first
    const contentHash = crypto.createHash('md5').update(content).digest('hex');
    const cachedData = cache.get(contentHash);
    if (cachedData) {
        logger.info('Returning cached study materials.');
        return cachedData;
    }

    try {
        const prompt = `
            You are an elite educational AI. I will provide you with course material or notes.
            Your task is to analyze this content and generate three components in valid JSON format:
            
            1. "studyGuide": A comprehensive summary of the key concepts, main ideas, and detailed explanations. (Markdown supported)
            2. "flashcards": An array of 5-10 objects with "question" and "answer" properties covering the core terms and facts.
            3. "questions": An array of 5 multiple-choice questions. Each object must have:
               "question": The question text
               "options": Array of 4 strings
               "correctAnswer": Index (0-3) of the correct option
               "explanation": Why this answer is correct.

            CONTENT TO ANALYZE:
            """
            ${content.slice(0, 10000)} // Truncate to stay within reasonable token limits
            """

            RESPONSE FORMAT (Strict JSON):
            {
              "studyGuide": "...",
              "flashcards": [{"question": "...", "answer": "..."}],
              "questions": [{"question": "...", "options": ["...", "..."], "correctAnswer": 0, "explanation": "..."}]
            }
        `;

        const currentModel = initModel();
        const result = await currentModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean JSON from potential markdown code blocks
        const cleanedJson = text.replace(/```json|```/gi, '').trim();
        const data = JSON.parse(cleanedJson);
        cache.set(contentHash, data);

        return data;
    } catch (err) {
        logger.error('AI Study Generation Error: %s', err.message);
        throw new Error('Neural synthesis failed. Please try with shorter or more structured text.');
    }
};
