const config = require('./src/config/env');
const connectDB = require('./src/config/db');
const { initPinecone } = require('./src/config/vectorDb');
const { queryVectors } = require('./src/services/vectorService');
const { generateEmbedding } = require('./src/rag/embedder');
const DocumentChunk = require('./src/models/DocumentChunk');

const testRetrieval = async () => {
  try {
    console.log('[TEST] Connecting to DB...');
    await connectDB();
    
    console.log('[TEST] Initializing Pinecone...');
    await initPinecone();
    
    console.log('[TEST] Checking stored chunks in DB...');
    const chunkCount = await DocumentChunk.countDocuments();
    console.log(`[TEST] Total chunks in DB: ${chunkCount}`);
    
    if (chunkCount > 0) {
      const sample = await DocumentChunk.findOne().limit(1);
      console.log('[TEST] Sample chunk:', JSON.stringify(sample, null, 2).substring(0, 300));
    }
    
    console.log('[TEST] Generating embedding for question...');
    const questionEmbedding = await generateEmbedding('What are the hostel rules?');
    console.log(`[TEST] Embedding generated, dimensions: ${questionEmbedding.length}`);
    
    console.log('[TEST] Querying vectors...');
    const matches = await queryVectors(questionEmbedding, { topK: 4 });
    console.log(`[TEST] Vector matches found: ${matches.length}`);
    console.log('[TEST] Matches:', JSON.stringify(matches, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error('[TEST] Error:', error.message, error.stack);
    process.exit(1);
  }
};

testRetrieval();
