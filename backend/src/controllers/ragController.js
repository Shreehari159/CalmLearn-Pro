const ragService = require('../services/ragService');
const logger = require('../utils/logger');

exports.uploadContext = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded. Please provide a document file.' });
        }

        const topic = req.body.topic || 'general';
        const fileBuffer = req.file.buffer;
        const mimeType = req.file.mimetype;
        const filename = req.file.originalname;

        const result = await ragService.ingestContent(fileBuffer, mimeType, filename, topic);
        
        return res.status(200).json({
            success: true,
            message: 'Content ingested successfully',
            data: result
        });
    } catch (error) {
        logger.error(`ragController.uploadContext error: ${error.message}`);
        return res.status(500).json({ success: false, error: 'Content ingestion failed. Ensure proper file format.' });
    }
};

/**
 * Handle user questions for the RAG chatbot using Groq (Llama 3).
 * POST /api/rag/ask
 */
exports.askChatbot = async (req, res) => {
  const { question } = req.body;

  // 1. Edge Case Handling & Input Validation
  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({ 
      success: false, 
      reply: "Please enter a valid question so I can help you." 
    });
  }

  try {
    const trimmedQuestion = question.trim();
    console.log(`Incoming Question: "${trimmedQuestion}"`);

    // GROQ CLIENT
    const Groq = require("groq-sdk");
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    // 2. RAG Context Retrieval (Pinecone) — gracefully skips if unavailable
    let context = "";
    try {
        const pineconeIndex = await ragService.initPineconeIndex();
        const { PineconeStore } = require('@langchain/pinecone');
        const { OpenAIEmbeddings } = require('@langchain/openai');
        
        const embeddings = new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY });
        const vectorStore = await PineconeStore.fromExistingIndex(embeddings, { pineconeIndex });
        const results = await vectorStore.similaritySearchWithScore(trimmedQuestion, 3);
        
        context = results
          .filter(([doc, score]) => score >= 0.7)
          .map(([doc]) => doc.pageContent)
          .join("\n\n");
          
        if (context) {
            console.log("RAG: Relevant context found and injected.");
        } else {
            console.log("RAG: No highly relevant context found.");
        }
    } catch (ragErr) {
        console.warn("RAG: Context retrieval skipped:", ragErr.message);
    }

    // 3. Groq Completion
    const systemPrompt = `You are CalmLearn AI Tutor.
Explain concepts step-by-step.
Use simple language.
Give examples when possible.
If the question is unclear, ask for clarification.`;

    const userPrompt = context 
        ? `Use the following context to help answer:\n\n${context}\n\nQuestion: ${trimmedQuestion}` 
        : trimmedQuestion;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
    });

    const aiReply = chatCompletion.choices[0].message.content;
    console.log(`AI Reply Generated (${aiReply.length} chars)`);

    return res.json({
      success: true,
      reply: aiReply,
    });

  } catch (err) {
    console.error("PROD ERROR:", err.message);

    return res.status(500).json({
      success: false,
      reply: "I'm having trouble accessing the AI service right now. Please try again later.",
      error: err.message,
    });
  }
};
