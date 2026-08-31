const OpenAI = require('openai');
const config = require('../config/env');

let openaiClient = null;

const getOpenAIClient = () => {
  if (!openaiClient && config.openaiApiKey) {
    openaiClient = new OpenAI({
      apiKey: config.openaiApiKey,
      maxRetries: 0,
      timeout: 5000,
    });
  }
  return openaiClient;
};

/**
 * Generate a deterministic pseudo-embedding vector for offline local testing
 * Dimension: 1536 (matches text-embedding-3-small)
 */
const generateMockEmbedding = (text, dim = 1536) => {
  const vector = new Array(dim).fill(0);
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  // Populate vector with normalized values derived from text hash and character frequencies
  for (let i = 0; i < dim; i++) {
    const charIndex = i % text.length;
    const charCode = text.charCodeAt(charIndex);
    vector[i] = Math.sin(hash + i + charCode * 0.1);
  }

  // Normalize vector to unit length
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  return magnitude > 0 ? vector.map(v => v / magnitude) : vector;
};

let openAIApiExhausted = false;

/**
 * Generate embedding for a single text string
 */
const generateEmbedding = async (text) => {
  const client = getOpenAIClient();

  if (!client || openAIApiExhausted) {
    return generateMockEmbedding(text);
  }

  try {
    const response = await client.embeddings.create({
      model: config.openaiEmbeddingModel,
      input: text.replace(/\n/g, ' '),
    });

    return response.data[0].embedding;
  } catch (error) {
    if (error.status === 429 || error.message.includes('credits') || error.message.includes('quota')) {
      openAIApiExhausted = true;
    }
    console.error(`[Embedder] OpenAI Embedding generation error: ${error.message}`);
    console.warn('[Embedder] Falling back to local vector representation.');
    return generateMockEmbedding(text);
  }
};

/**
 * Generate embeddings for multiple text chunks in batches
 */
const generateBatchEmbeddings = async (texts, batchSize = 50) => {
  const client = getOpenAIClient();

  if (!client) {
    return texts.map(t => generateMockEmbedding(t));
  }

  const results = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize).map(t => t.replace(/\n/g, ' '));
    try {
      const response = await client.embeddings.create({
        model: config.openaiEmbeddingModel,
        input: batch,
      });

      // Sort by index to maintain ordering
      const sorted = response.data.sort((a, b) => a.index - b.index);
      for (const item of sorted) {
        results.push(item.embedding);
      }
    } catch (error) {
      console.error(`[Embedder] Batch embedding error: ${error.message}`);
      // Fallback for this batch
      for (const text of batch) {
        results.push(generateMockEmbedding(text));
      }
    }
  }

  return results;
};

module.exports = {
  generateEmbedding,
  generateBatchEmbeddings,
  generateMockEmbedding,
};
