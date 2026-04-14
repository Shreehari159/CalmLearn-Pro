const axios = require('axios');
const logger = require('../utils/logger');

const API_URL = 'https://api.openai.com/v1/chat/completions';

const callGroq = async (messages, temperature = 0.7) => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
        logger.warn('Groq API key missing. Operating in DEMO MODE.');
        return null;
    }

    try {
        const Groq = require("groq-sdk");
        const groq = new Groq({ apiKey });

        const completion = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages,
            temperature,
            response_format: { type: "json_object" } // Groq supports JSON mode
        });

        return completion.choices[0].message.content;
    } catch (err) {
        logger.error('Groq API Error: %s', err.message);
        return null; // Let the caller handle the fallback
    }
};

const callOpenAI = callGroq; // Keep name for compatibility or refactor callers

exports.generateQuestions = async (topic, difficulty = 'intermediate') => {
    try {
        const prompt = `Generate 5 ${difficulty} level multiple-choice questions about ${topic}. 
        Format strictly as a JSON array of objects with: questionText, options (array of 4 strings), and correctAnswer (index 0-3).`;

        const content = await callOpenAI([{ role: "user", content: prompt }]);
        if (!content) return exports.getMockQuestions(topic, difficulty);

        return JSON.parse(content);
    } catch (err) {
        logger.error('Quiz Gen Error: %s', err.message);
        return exports.getMockQuestions(topic, difficulty);
    }
};

exports.generateInterviewQuestions = async (domain) => {
    try {
        const prompt = `Generate 5 technical interview questions for a ${domain} role. 
        Format strictly as a JSON array of objects with: id (number), question (string), difficulty (string).`;

        const content = await callOpenAI([{ role: "user", content: prompt }]);
        if (!content) return exports.getMockInterviewQuestions(domain);

        return JSON.parse(content);
    } catch (err) {
        logger.error('Interview Gen Error: %s', err.message);
        return exports.getMockInterviewQuestions(domain);
    }
};

exports.evaluateAnswers = async (domain, answers) => {
    try {
        const prompt = `As a technical recruiter, evaluate these ${domain} interview answers: ${JSON.stringify(answers)}. 
        Format strictly as a JSON object with: score (0-100), feedback (string), improvementAreas (array of strings).`;

        const content = await callOpenAI([{ role: "user", content: prompt }]);
        if (!content) throw new Error('Demo Fallback');

        return JSON.parse(content);
    } catch (err) {
        return {
            score: 82,
            feedback: "Great technical understanding of core principles. Your explanations are clear, though you could delve deeper into scalability trade-offs in distributed systems.",
            improvementAreas: [
                "Detailed architectural trade-offs",
                "Advanced performance optimization hooks",
                "Scalability considerations"
            ]
        };
    }
};

exports.getMockQuestions = (topic, difficulty) => {
    const questions = {
        "javascript": [
            { questionText: "What is the result of '2' + 2?", options: ["4", "22", "NaN", "undefined"], correctAnswer: 1 },
            { questionText: "Which of the following is not a JS data type?", options: ["Boolean", "String", "Float", "Symbol"], correctAnswer: 2 },
            { questionText: "Explain closures in JavaScript.", options: ["Function within a function", "Lexical environment access", "Memory management", "Wait for event loop"], correctAnswer: 1 }
        ],
        "react": [
            { questionText: "What does JSX stand for?", options: ["JavaScript XML", "JSON Xtension", "Java Syntax X", "JavaScript Xpath"], correctAnswer: 0 },
            { questionText: "Purpose of useEffect hook?", options: ["Handle side effects", "Manage state", "Direct DOM access", "Routing"], correctAnswer: 0 }
        ],
        "default": [
            {
                questionText: `Advanced ${topic} conceptual question?`,
                options: ["Optimized approach", "Legacy approach", "Incorrect approach", "Alternative approach"],
                correctAnswer: 0
            },
            {
                questionText: `Technical challenge involving ${topic}?`,
                options: ["Option A", "Option B", "Option C", "Option D"],
                correctAnswer: 1
            }
        ]
    };
    return questions[topic.toLowerCase()] || questions["default"];
};

exports.getMockInterviewQuestions = (domain) => {
    const mockData = {
        "frontend": [
            { id: 1, question: "How does the virtual DOM work in React?", difficulty: "Intermediate" },
            { id: 2, question: "Explain CSS transitions vs animations.", difficulty: "Beginner" },
            { id: 3, question: "What are the core differences between REST and GraphQL?", difficulty: "Intermediate" }
        ],
        "backend": [
            { id: 1, question: "Describe how Node.js handles asynchronous operations.", difficulty: "Intermediate" },
            { id: 2, question: "When would you choose NoSQL over SQL?", difficulty: "Advanced" }
        ],
        "default": [
            { id: 1, question: `Explain the core concepts of ${domain}.`, difficulty: 'Intermediate' },
            { id: 2, question: `How do you optimize performance in ${domain}?`, difficulty: 'Advanced' }
        ]
    };
    return mockData[domain.toLowerCase()] || mockData["default"];
};

