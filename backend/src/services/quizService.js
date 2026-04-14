/**
 * Dynamic Quiz Service
 * Fetches fresh trivia questions from The Trivia API on every request.
 * Questions are shuffled so they feel different every time.
 */

const axios = require('axios');
const logger = require('../utils/logger');

const TRIVIA_API_URL = 'https://the-trivia-api.com/v2/questions';

// Map our category names to Trivia API categories
const CATEGORY_MAP = {
    javascript: 'science',
    programming: 'science',
    general: 'general_knowledge',
    science: 'science',
    history: 'history',
    geography: 'geography',
    default: '' // empty = all categories
};

class QuizService {
    /**
     * Fetch dynamic quiz questions from The Trivia API.
     * @param {object} options
     * @param {string} [options.category] - Optional category filter
     * @param {string} [options.difficulty] - 'easy' | 'medium' | 'hard'
     * @param {number} [options.limit=5] - Number of questions (max 20)
     * @returns {Promise<Array>} Array of structured question objects
     */
    async fetchDynamicQuestions({ category = '', difficulty = '', limit = 5 } = {}) {
        try {
            const params = {
                limit: Math.min(limit, 20) // Trivia API max is 20
            };

            // Apply optional filters
            if (difficulty) params.difficulties = difficulty;
            if (category && CATEGORY_MAP[category.toLowerCase()]) {
                params.categories = CATEGORY_MAP[category.toLowerCase()];
            }

            const response = await axios.get(TRIVIA_API_URL, { params, timeout: 8000 });
            const questions = response.data;

            if (!Array.isArray(questions) || questions.length === 0) {
                throw new Error('No questions returned from Trivia API');
            }

            // Transform and shuffle options for each question
            return questions.map(q => this._transformQuestion(q));
        } catch (error) {
            logger.error('Trivia API Error:', error.message);
            // Return fallback static questions so the quiz page never breaks
            return this._getFallbackQuestions(limit);
        }
    }

    /**
     * Transform a Trivia API question into our structured format.
     * Shuffles the answer options so the correct answer isn't always in the same position.
     */
    _transformQuestion(q) {
        const allOptions = [q.correctAnswer, ...q.incorrectAnswers];
        const shuffled = this._shuffleArray(allOptions);
        const correctIndex = shuffled.indexOf(q.correctAnswer);

        return {
            question: q.question?.text || q.question,
            options: shuffled,
            correctAnswer: correctIndex, // index into options array
            correctAnswerText: q.correctAnswer,
            category: q.category || 'General Knowledge',
            difficulty: q.difficulty || 'medium'
        };
    }

    /**
     * Fisher-Yates shuffle algorithm.
     */
    _shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    /**
     * Static fallback questions in case the Trivia API is unreachable.
     */
    _getFallbackQuestions(limit = 5) {
        const fallbacks = [
            {
                question: 'What does HTML stand for?',
                options: ['HyperText Markup Language', 'HighText Machine Language', 'Hyperlink and Text Markup Language', 'HyperText Modern Language'],
                correctAnswer: 0,
                correctAnswerText: 'HyperText Markup Language',
                category: 'Web Development',
                difficulty: 'easy'
            },
            {
                question: 'Which hook is used to manage state in React?',
                options: ['useEffect', 'useState', 'useContext', 'useReducer'],
                correctAnswer: 1,
                correctAnswerText: 'useState',
                category: 'React',
                difficulty: 'easy'
            },
            {
                question: 'What does API stand for?',
                options: ['Application Programming Interface', 'Application Process Integration', 'Automated Programming Interface', 'Application Protocol Integration'],
                correctAnswer: 0,
                correctAnswerText: 'Application Programming Interface',
                category: 'General',
                difficulty: 'easy'
            },
            {
                question: 'Which company developed Node.js?',
                options: ['Google', 'Microsoft', 'OpenJS Foundation', 'Facebook'],
                correctAnswer: 2,
                correctAnswerText: 'OpenJS Foundation',
                category: 'Node.js',
                difficulty: 'medium'
            },
            {
                question: 'What type of database is MongoDB?',
                options: ['Relational', 'Document-oriented (NoSQL)', 'Graph', 'Key-Value'],
                correctAnswer: 1,
                correctAnswerText: 'Document-oriented (NoSQL)',
                category: 'Databases',
                difficulty: 'easy'
            },
            {
                question: 'What does CSS stand for?',
                options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style System', 'Colorful Style Sheets'],
                correctAnswer: 1,
                correctAnswerText: 'Cascading Style Sheets',
                category: 'Web Development',
                difficulty: 'easy'
            },
            {
                question: 'Which method is used to add an element at the end of an array in JavaScript?',
                options: ['append()', 'push()', 'addLast()', 'insert()'],
                correctAnswer: 1,
                correctAnswerText: 'push()',
                category: 'JavaScript',
                difficulty: 'easy'
            }
        ];

        // Return a shuffled slice of the fallback pool
        return this._shuffleArray(fallbacks).slice(0, Math.min(limit, fallbacks.length));
    }
}

module.exports = new QuizService();
