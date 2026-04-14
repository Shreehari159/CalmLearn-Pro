const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ChatHistory = require('../models/ChatHistory');
const axios = require('axios');

// Advanced Knowledge Base Map for Fallback
const knowledgeBase = {
    "jwt": "JSON Web Token (JWT) is an open standard (RFC 7519) that defines a compact and self-contained way for securely transmitting information between parties as a JSON object. It is commonly used for authentication in MERN apps.",
    "react": "React is a free and open-source front-end JavaScript library for building user interfaces based on components. It is maintained by Meta and a community of developers.",
    "hook": "Hooks are functions that let you 'hook into' React state and lifecycle features from function components. Common hooks include useState and useEffect.",
    "mongodb": "MongoDB is a source-available cross-platform document-oriented database program. It is classified as a NoSQL database program, using JSON-like documents with optional schemas.",
    "node": "Node.js is a cross-platform, open-source server environment that can run on Windows, Linux, Unix, macOS, and more. Node.js runs on the V8 JavaScript engine.",
    "api": "API stands for Application Programming Interface. It is a set of definitions and protocols for building and integrating application software.",
    "redux": "Redux is an open-source JavaScript library for managing and centralizing application state. It is most commonly used with libraries such as React or Angular."
};

router.post('/', protect, async (req, res) => {
    const { message } = req.body;
    let botReply = "I'm not sure about that. I recommend checking the official documentation.";

    // Groq Integration (Replacing OpenAI for stability/cost)
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey && groqKey.trim() !== '') {
        try {
            const Groq = require("groq-sdk");
            const groq = new Groq({ apiKey: groqKey });
            
            const completion = await groq.chat.completions.create({
                model: "llama-3.1-8b-instant",
                messages: [
                    { role: "system", content: "You are a senior software engineer and mentor. Give clear, structured answers to coding questions. Provide code examples where helpful. Keep answers concise." },
                    { role: "user", content: message }
                ],
                temperature: 0.7,
                max_tokens: 512,
            });

            botReply = completion.choices[0].message.content.trim();
        } catch (error) {
            console.log("Groq API Error, falling back to rule-based system:", error.message);
        }
    }

    // Fallback Logic if OpenAI key missing or failed
    if (botReply === "I'm not sure about that. I recommend checking the official documentation." || !process.env.OPENAI_API_KEY) {
        const lowerMsg = message.toLowerCase();

        // Keyword Extraction Strategy
        const words = lowerMsg.split(' ');
        let bestMatch = null;

        for (const word of words) {
            if (knowledgeBase[word]) {
                bestMatch = knowledgeBase[word];
                break; // Found a keyword
            }
        }

        if (bestMatch) {
            botReply = bestMatch;
        } else {
            // Conversational Fallbacks
            if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) botReply = "Hello! Ready to write some code today?";
            else if (lowerMsg.includes('help')) botReply = "I can help you find courses, take quizzes, or explain concepts like React, Node, or JWT.";
            else if (lowerMsg.includes('quiz')) botReply = "You can test your skills in the Quiz section!";
            else if (lowerMsg.includes('thank')) botReply = "You're welcome! Happy coding!";
        }
    }

    try {
        let chat = await ChatHistory.findOne({ user: req.user.id });
        if (!chat) {
            chat = new ChatHistory({ user: req.user.id, messages: [] });
        }

        chat.messages.push({ sender: 'user', text: message });
        chat.messages.push({ sender: 'bot', text: botReply });

        await chat.save();
        res.json(botReply);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// ... existing get history route ...
router.get('/history', protect, async (req, res) => {
    try {
        const chat = await ChatHistory.findOne({ user: req.user.id });
        res.json(chat ? chat.messages : []);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;
