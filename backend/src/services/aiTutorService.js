/**
 * aiTutorService.js
 * Context-aware AI Tutor with conversation memory.
 * Uses Groq (Llama 3) for all AI responses.
 */

const Groq = require('groq-sdk');
const logger = require('../utils/logger');

const TUTOR_SYSTEM_PROMPT = `You are CalmLearn AI Tutor — an expert educational assistant.

Your mission:
- Help students understand complex technical and academic topics
- Explain concepts clearly with step-by-step breakdowns
- Provide real-world examples and analogies
- Generate practice questions when asked
- Be encouraging, patient, and pedagogically sound

Rules:
- If context is provided from study materials, prioritize that context in your response
- Otherwise use your general knowledge
- Keep responses focused and educational
- Always offer to go deeper on any topic
- Never give medical, legal, or financial advice`;

class AiTutorService {
    constructor() {
        this.client = null;
        this._init();
    }

    _init() {
        const key = process.env.GROQ_API_KEY;
        if (!key) { logger.warn('GROQ_API_KEY missing for AiTutorService'); return; }
        this.client = new Groq({ apiKey: key });
        logger.info('AiTutorService initialized');
    }

    /**
     * Ask the AI Tutor a question.
     * @param {string} question - The student's question
     * @param {string} context - Optional document context to ground the answer
     * @param {Array} history - Array of {role: 'user'|'assistant', content: string}
     * @returns {Promise<string>} The tutor's response
     */
    async askTutor(question, context = '', history = []) {
        if (!this.client) {
            return 'AI Tutor is currently offline. Please ensure GROQ_API_KEY is configured.';
        }

        try {
            let contextToUse = context;
            
            // If context is short or missing, try to retrieve from Pinecone if the ragService is available
            // Note: In this version, we'll rely on the context passed from the frontend which comes from the ingested document
            
            let userContent = question;
            if (contextToUse && contextToUse.length > 20) {
                userContent = `DOCUMENT CONTEXT:\n\"\"\"\n${contextToUse.slice(0, 6000)}\n\"\"\"\n\nUsing ONLY the provided context above, answer the student's question. If the answer is not in the context, say you don't know based on the material but offer a general explanation if helpful.\n\nSTUDENT QUESTION: ${question}`;
            }

            // Build messages array with history
            const messages = [
                { role: 'system', content: TUTOR_SYSTEM_PROMPT },
                ...history.slice(-6), // Keep history compact
                { role: 'user', content: userContent }
            ];

            const completion = await this.client.chat.completions.create({
                model: 'llama3-70b-8192',
                messages,
                temperature: 0.5,
                max_tokens: 2048,
            });

            return completion.choices[0].message.content;

        } catch (error) {
            logger.error('AiTutor error:', error.message);
            return 'I encountered an error processing your question. Please try rephrasing or ask something else.';
        }
    }

    /**
     * Format conversation history for Groq Chat API
     * @param {Array} messages - Array of {role: 'user'|'bot', text: string}
     * @returns {Array} Groq-formatted history
     */
    formatHistory(messages) {
        return messages
            .filter(m => m.text && m.text.trim().length > 0)
            .map(m => ({
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.text
            }));
    }
}

module.exports = new AiTutorService();
