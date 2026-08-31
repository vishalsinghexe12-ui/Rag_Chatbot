const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',

  // Database
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college_rag_chatbot',

  // Authentication
  jwtSecret: process.env.JWT_SECRET || 'super_secret_college_rag_jwt_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Google AI Studio
  googleApiKey: process.env.GOOGLE_API_KEY || '',
  googleModel: process.env.GOOGLE_MODEL || 'gemini-2.0-flash',

  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  openaiEmbeddingModel: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',

  // Pinecone Vector DB
  pineconeApiKey: process.env.PINECONE_API_KEY || '',
  pineconeIndex: process.env.PINECONE_INDEX || 'college-knowledge-base',
  pineconeEnvironment: process.env.PINECONE_ENVIRONMENT || 'us-east-1',

  // RAG Configuration
  chunkSize: parseInt(process.env.CHUNK_SIZE || '800', 10),
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP || '150', 10),
  topK: parseInt(process.env.TOP_K || '4', 10),
  similarityThreshold: parseFloat(process.env.SIMILARITY_THRESHOLD || '0.30'),

  // Storage
  uploadDir: path.join(__dirname, '../../uploads'),
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '15', 10),
};

module.exports = config;
