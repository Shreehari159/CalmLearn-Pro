# CalmLearn Pro RAG Chatbot Setup Guide

This document outlines how to set up, test, and use the new Retrieval-Augmented Generation (RAG) feature within CalmLearn Pro.

## 1. Environment Setup

Ensure your `backend/.env` file contains your real API keys for OpenAI and Pinecone.

```env
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=pcsk-...
PINECONE_INDEX=calmlearn-rag
```

**Note:** The application uses `text-embedding-3-small`, which outputs vectors of `1536` dimensions. If the index does not exist, the backend will attempt to automatically create it upon your first upload or query. Wait 10 seconds for the index to initialize upon creation.

## 2. Install Dependencies

From the `backend` directory, run:
```bash
npm install
```

## 3. Run the Server

```bash
npm run dev
```

## 4. Test Usage

### Step 4A: Ingest Document (Upload Context)
You can upload either a `.txt` or `.pdf` file.

**cURL Example (Text):**
```bash
curl -X POST http://localhost:5000/api/rag/upload \
  -F "document=@./path/to/sample.txt" \
  -F "topic=Machine Learning Basics"
```

**cURL Example (PDF):**
```bash
curl -X POST http://localhost:5000/api/rag/upload \
  -F "document=@./path/to/react-guide.pdf" \
  -F "topic=React"
```

**Expected Success Response:**
```json
{
  "success": true,
  "message": "Content ingested successfully",
  "data": {
    "success": true,
    "chunksIngested": 15
  }
}
```

### Step 4B: Query Chatbot (Ask)
Once content is ingested, you can query the chatbot. It will retrieve relevant chunks and stick strictly to the context provided.

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/rag/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Explain the useState hook."}'
```

**Expected Response (if context found):**
```json
{
  "success": true,
  "reply": "The useState hook is a function that lets you add React state to function components..."
}
```

**Expected Response (if answer is NOT in context):**
```json
{
  "success": false,
  "reply": "I don't know"
}
```

## Troubleshooting
- **No documents found above similarity threshold / Returns "I don't know" unexpectedly**: Ensure you wait a few moments after ingestion for Pinecone to index the vectors if querying immediately after upload. Ensure your topic matches the query strongly enough (Similarity > 0.70).
- **Token Overflow Check**: Handled by the backend, limits context to 3000 tokens per prompt request safely ignoring excess retrieved chunks.
