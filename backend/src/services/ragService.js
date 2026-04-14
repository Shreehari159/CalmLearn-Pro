const { OpenAIEmbeddings } = require('@langchain/openai');
const { Pinecone } = require('@pinecone-database/pinecone');
const { PineconeStore } = require('@langchain/pinecone');
const crypto = require('crypto');
const logger = require('../utils/logger');
const fileProcessor = require('./fileProcessor');

// Constants
const EMBEDDING_MODEL = 'text-embedding-3-small';

class RagService {
    constructor() {
        this.indexName = process.env.PINECONE_INDEX || 'calmlearn-index';
        
        this.pinecone = process.env.PINECONE_API_KEY 
            ? new Pinecone({ apiKey: process.env.PINECONE_API_KEY })
            : null;

        this.embeddings = new OpenAIEmbeddings({
            openAIApiKey: process.env.OPENAI_API_KEY,
            modelName: EMBEDDING_MODEL,
        });

        this.ingestedHashes = new Set();
    }

    async initPineconeIndex() {
        if (!this.pinecone) {
            throw new Error("Pinecone not initialized. Check your PINECONE_API_KEY.");
        }

        try {
            const indexes = await this.pinecone.listIndexes();
            const exists = indexes.indexes?.some(i => i.name === this.indexName);

            if (!exists) {
                logger.info(`Creating Pinecone index: ${this.indexName}`);
                await this.pinecone.createIndex({
                    name: this.indexName,
                    dimension: 1536,
                    metric: 'cosine',
                    spec: {
                        serverless: { cloud: 'aws', region: 'us-east-1' }
                    }
                });

                await new Promise(r => setTimeout(r, 10000));
            }

            return this.pinecone.index(this.indexName);
        } catch (error) {
            logger.error(`Pinecone init error: ${error.message}`);
            throw error;
        }
    }

    /**
     * Splits text into chunks by word count
     */
    chunkTextByWords(text, size = 600, overlap = 100) {
        const words = text.split(/\s+/);
        const chunks = [];
        
        for (let i = 0; i < words.length; i += (size - overlap)) {
            const chunk = words.slice(i, i + size).join(' ');
            if (chunk.trim()) chunks.push(chunk);
            if (i + size >= words.length) break;
        }
        
        return chunks;
    }

    async ingestContent(fileBuffer, mimeType, filename, topic = 'general') {
        try {
            logger.info(`Ingesting file: ${filename}`);

            // 1. Extract Text (ONLY ONE METHOD)
            const textContent = await fileProcessor.extractText(fileBuffer, mimeType, filename);

            if (!textContent || !textContent.trim()) {
                throw new Error('Extracted text is empty. Possibly scanned PDF.');
            }

            // 2. Hash for duplicate detection
            const contentHash = crypto.createHash('md5').update(textContent).digest('hex');

            if (this.ingestedHashes.has(contentHash)) {
                logger.info(`Duplicate content detected for ${filename}. Skipping.`);
                return { success: true, duplicate: true };
            }

            // 3. Chunking (WORD BASED)
            const chunks = this.chunkTextByWords(textContent, 600, 100);

            const documents = chunks.map((chunk, i) => ({
                pageContent: chunk,
                metadata: {
                    source: filename,
                    topic,
                    chunkId: `${filename}-${i}`,
                    hash: contentHash
                }
            }));

            // 4. Store in Pinecone
            const pineconeIndex = await this.initPineconeIndex();

            await PineconeStore.fromDocuments(documents, this.embeddings, {
                pineconeIndex
            });

            this.ingestedHashes.add(contentHash);
            logger.info(`Ingested ${documents.length} chunks for ${filename}`);

            return { success: true, chunksIngested: documents.length };

        } catch (err) {
            logger.error(`Ingest Error: ${err.message}`);
            throw err;
        }
    }

    async retrieveContext(query, topK = 5) {
        try {
            const pineconeIndex = await this.initPineconeIndex();

            const vectorStore = await PineconeStore.fromExistingIndex(
                this.embeddings,
                { pineconeIndex }
            );

            const results = await vectorStore.similaritySearch(query, topK);

            return results.map(doc => doc.pageContent).join("\n\n---\n\n");

        } catch (err) {
            logger.error("Retrieval error:", err.message);
            return "";
        }
    }
}

module.exports = new RagService();
