/**
 * studyEngineService.js
 * Full AI Study Material Engine — Penseum-style.
 * Uses Groq (Llama 3) for all AI generation.
 * Accepts raw text and generates:
 *   - Study Guide
 *   - Flashcards
 *   - Practice Questions (MCQ)
 *   - Key Concepts Summary
 */

const Groq = require('groq-sdk');
const NodeCache = require('node-cache');
const crypto = require('crypto');
const logger = require('../utils/logger');

const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 }); // 5-min cache

class StudyEngineService {
    constructor() {
        this.client = null;
        this._init();
    }

    _init() {
        const key = process.env.GROQ_API_KEY;
        if (!key) { logger.warn('GROQ_API_KEY missing for StudyEngineService'); return; }
        this.client = new Groq({ apiKey: key });
        logger.info('StudyEngineService initialized');
    }

    cleanText(text) {
        return (text || '')
            .replace(/[\r\n]+/g, '\n')
            .replace(/[^\x20-\x7E\n]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Splits text into chunks by word count (Approx 600 words)
     */
    chunkText(text, size = 600) {
        const words = text.split(/\s+/);
        const chunks = [];
        for (let i = 0; i < words.length; i += size) {
            chunks.push(words.slice(i, i + size).join(' '));
        }
        return chunks;
    }

    async processChunk(chunk, idx, total) {
        if (!this.client) throw new Error('AI model not initialized');
        const cacheKey = `study_chunk_${crypto.createHash('md5').update(chunk).digest('hex')}`;
        const cached = cache.get(cacheKey);
        if (cached) return cached;

        const prompt = `You are a world-class educational AI. Analyze this material (Part ${idx + 1}/${total}) and generate comprehensive study assets.
        
RESPONSE MUST BE ONLY VALID JSON.

TEXT:
"""
${chunk}
"""

JSON SCHEMA:
{
  "guide": "A detailed, structured study guide in Markdown. Focus on depth and clarity. Use headings and bullet points.",
  "flashcards": [
    {"question": "Term/Question", "answer": "Definition/Explanation"}
  ],
  "practiceQuestions": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "..."
    }
  ],
  "keyConcepts": ["Concept Name 1", "Concept Name 2"]
}`;

        try {
            const completion = await this.client.chat.completions.create({
                model: 'llama3-70b-8192',
                messages: [
                    { role: 'system', content: 'You are an educational AI. You output ONLY strictly valid JSON based on the provided schema.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.4,
                response_format: { type: 'json_object' }
            });

            const raw = completion.choices[0].message.content.trim();
            const parsed = JSON.parse(raw);
            cache.set(cacheKey, parsed);
            return parsed;
        } catch (err) {
            logger.error(`StudyEngine chunk ${idx} error:`, err.message);
            return null;
        }
    }

    async generateStudyMaterial(rawContent) {
        const cleaned = this.cleanText(rawContent);
        if (cleaned.length < 50) throw new Error('Content too short for analysis (minimum 50 characters)');

        const chunks = this.chunkText(cleaned, 600);
        logger.info(`StudyEngine: Processing ${chunks.length} chunk(s) using Llama 3 70B...`);

        // Execute in sequence to avoid rate limits, or use Promise.all if limits allow
        const results = [];
        for (let i = 0; i < chunks.length; i++) {
            const res = await this.processChunk(chunks[i], i, chunks.length);
            if (res) results.push(res);
        }

        if (results.length === 0) throw new Error('AI failed to process document. Please try again or with a different document.');

        return {
            studyGuide: results.map(r => r.guide || '').join('\n\n'),
            flashcards: results.flatMap(r => (r.flashcards || []).map(f => ({
                question: f.question,
                answer: f.answer
            }))),
            practiceQuestions: results.flatMap(r => r.practiceQuestions || []),
            keyConcepts: [...new Set(results.flatMap(r => r.keyConcepts || []))]
        };
    }
}

module.exports = new StudyEngineService();
