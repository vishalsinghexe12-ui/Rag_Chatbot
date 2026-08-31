const config = require('./src/config/env');
const connectDB = require('./src/config/db');
const { initPinecone } = require('./src/config/vectorDb');
const { queryRAGPipeline } = require('./src/services/ragService');

const testChat = async () => {
  try {
    console.log('[TEST] Connecting to DB...');
    await connectDB();
    
    console.log('[TEST] Initializing Pinecone...');
    await initPinecone();
    
    console.log('[TEST] Testing RAG pipeline with question: "What are the hostel rules?"');
    
    const result = await queryRAGPipeline({
      question: 'What are the hostel rules?',
      history: [],
      filters: {},
    });
    
    console.log('[TEST] RAG Result:', JSON.stringify(result, null, 2));
    process.exit(0);
  } catch (error) {
    console.error('[TEST] Error:', error.message);
    process.exit(1);
  }
};

testChat();
