/**
 * Gemini AI Service
 * Uses Google Generative AI (Gemini 1.5 Flash) to power the learning assistant chatbot.
 * Provides graceful fallback if the API is unavailable.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

// System prompt that defines the chatbot persona and scope
const SYSTEM_PROMPT = `You are CalmLearn AI, an expert programming and computer science tutor.
Your mission is to help students learn efficiently by:
- Explaining complex architectural and programming concepts with high technical accuracy.
- Providing high-quality, clean code examples in modern languages (JS/TS, Python, Go, etc.).
- Helping with debugging by explaining the "why" behind errors.
- Summarizing technical material and preparing students for elite-level interviews and quizzes.
- Encouraging best practices, performance optimization, and clean code principles.

Respond with authority but remain encouraging. If a query is outside the scope of CS or learning, gracefully pivot back to technology and education.`;

class GeminiService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.model = null;
        this._init();
    }

    _init() {
        if (!this.apiKey) {
            logger.warn('GEMINI_API_KEY not set. Chatbot will use fallback responses.');
            return;
        }
        try {
            const genAI = new GoogleGenerativeAI(this.apiKey);
            this.model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash-latest',
                systemInstruction: SYSTEM_PROMPT
            });
            logger.info('Gemini AI Service initialized successfully.');
        } catch (err) {
            logger.error('Failed to initialize Gemini AI:', err.message);
        }
    }

    /**
     * Ask Gemini a question and get an AI-generated answer.
     * Falls back to a helpful message if the API is unavailable.
     * @param {string} message - The user's question
     * @returns {Promise<string>} The AI response text
     */
    async askGemini(message) {
        if (!this.model) {
            return this._fallbackResponse(message);
        }

        try {
            const result = await this.model.generateContent(message);
            const response = await result.response;
            return response.text();
        } catch (error) {
            logger.error('Gemini API Error:', error.message);
            // Return a graceful fallback instead of throwing
            return this._fallbackResponse(message);
        }
    }

    /**
     * Rule-based fallback when Gemini API is unavailable.
     * @param {string} message
     * @returns {string}
     */
    _fallbackResponse(message) {
        const lower = message.toLowerCase();
        if (lower.includes('hello') || lower.includes('hi')) {
            return "Hello! I'm CalmLearn AI. Ask me anything about programming or your courses!";
        }
        if (lower.includes('react')) {
            return "React is a JavaScript library for building user interfaces using components. Key concepts include props, state, hooks (useState, useEffect), and the virtual DOM.";
        }
        if (lower.includes('node') || lower.includes('express')) {
            return "Node.js is a runtime that executes JavaScript on the server. Express is the most popular web framework built on top of Node.js for creating APIs and web servers.";
        }
        if (lower.includes('mongodb') || lower.includes('mongoose')) {
            return "MongoDB is a NoSQL document database. Mongoose is an ODM (Object Data Modeling) library for MongoDB in Node.js, providing schemas and validation.";
        }
        if (lower.includes('quiz') || lower.includes('test')) {
            return "Head to the Quiz section to test your skills! We have challenges for JavaScript, React, Node.js, and more.";
        }
        return "I'm your CalmLearn AI assistant! I can help you understand programming concepts, explain course topics, and guide your learning journey. What would you like to learn today?";
    }
}

module.exports = new GeminiService();
