const { Pinecone } = require('@pinecone-database/pinecone');
const config = require('./env');

let pineconeClient = null;
let pineconeIndexInstance = null;

const initPinecone = async () => {
  if (!config.pineconeApiKey) {
    console.log('[VectorDB] PINECONE_API_KEY not provided. Operating in Local Memory Vector Store mode.');
    return null;
  }

  try {
    pineconeClient = new Pinecone({
      apiKey: config.pineconeApiKey,
    });

    pineconeIndexInstance = pineconeClient.index(config.pineconeIndex);
    console.log(`[VectorDB] Pinecone initialized with index: ${config.pineconeIndex}`);
    return pineconeIndexInstance;
  } catch (error) {
    console.error(`[VectorDB] Pinecone initialization failed: ${error.message}`);
    console.warn('[VectorDB] Falling back to Local Memory Vector Store mode.');
    return null;
  }
};

const getPineconeIndex = () => pineconeIndexInstance;
const getPineconeClient = () => pineconeClient;

module.exports = {
  initPinecone,
  getPineconeIndex,
  getPineconeClient,
};
