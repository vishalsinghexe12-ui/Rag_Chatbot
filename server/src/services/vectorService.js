const { getPineconeIndex } = require('../config/vectorDb');
const config = require('../config/env');

// In-Memory Vector Store for fallback/local development mode
const inMemoryVectors = new Map();

// Flag to track if vectors have been rebuilt
let vectorsInitialized = false;

/**
 * Compute cosine similarity between two vectors
 */
const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Rebuild in-memory vector store from stored chunks in MongoDB
 * Called on server startup or when vector store is empty
 */
const initializeVectorStore = async () => {
  if (vectorsInitialized && inMemoryVectors.size > 0) {
    return;
  }

  try {
    const DocumentChunk = require('../models/DocumentChunk');
    const { generateEmbedding } = require('../rag/embedder');
    
    console.log('[VectorService] Initializing vector store from MongoDB chunks...');
    
    const chunks = await DocumentChunk.find({}).lean();
    
    if (chunks.length === 0) {
      console.log('[VectorService] No chunks found in MongoDB');
      vectorsInitialized = true;
      return;
    }
    
    console.log(`[VectorService] Found ${chunks.length} chunks, generating embeddings...`);
    
    for (const chunk of chunks) {
      try {
        const embedding = await generateEmbedding(chunk.content);
        inMemoryVectors.set(chunk._id.toString(), {
          id: chunk._id.toString(),
          values: embedding,
          metadata: {
            documentId: chunk.documentId.toString(),
            documentName: chunk.metadata?.documentTitle || 'Unknown',
            content: chunk.content,
            category: chunk.metadata?.category || 'General',
            department: chunk.metadata?.department || 'General',
            pageNumber: chunk.metadata?.pageNumber || chunk.chunkIndex + 1,
          },
        });
      } catch (error) {
        console.error(`[VectorService] Failed to embed chunk ${chunk._id}: ${error.message}`);
      }
    }
    
    console.log(`[VectorService] ✅ Vector store initialized with ${inMemoryVectors.size} vectors`);
    vectorsInitialized = true;
  } catch (error) {
    console.error(`[VectorService] Error initializing vector store: ${error.message}`);
    vectorsInitialized = false;
  }
};

/**
 * Upsert vectors into Pinecone or fallback memory store
 * @param {Array<{id: string, values: number[], metadata: Object}>} vectors
 */
const upsertVectors = async (vectors) => {
  const index = getPineconeIndex();

  if (index) {
    try {
      // Batch upserts to Pinecone in groups of 100
      const batchSize = 100;
      for (let i = 0; i < vectors.length; i += batchSize) {
        const batch = vectors.slice(i, i + batchSize);
        await index.upsert(batch);
      }
      console.log(`[VectorService] Successfully upserted ${vectors.length} vectors to Pinecone.`);
      return true;
    } catch (error) {
      console.error(`[VectorService] Pinecone upsert failed: ${error.message}. Saving to in-memory store.`);
    }
  }

  // Fallback to In-Memory Vector Store
  for (const vec of vectors) {
    inMemoryVectors.set(vec.id, {
      id: vec.id,
      values: vec.values,
      metadata: vec.metadata,
    });
  }
  console.log(`[VectorService] Stored ${vectors.length} vectors in local memory store (Total: ${inMemoryVectors.size}).`);
  return true;
};

/**
 * Query vector store by embedding vector with optional metadata filtering
 * @param {number[]} queryVector
 * @param {Object} options { topK, filter }
 * @returns {Promise<Array<{id: string, score: number, metadata: Object}>>}
 */
const queryVectors = async (queryVector, options = {}) => {
  // Initialize vectors from MongoDB if not already done
  if (inMemoryVectors.size === 0 && !vectorsInitialized) {
    await initializeVectorStore();
  }

  const topK = options.topK || config.topK || 4;
  const filter = options.filter || {};
  const index = getPineconeIndex();

  if (index) {
    try {
      const queryRequest = {
        vector: queryVector,
        topK,
        includeMetadata: true,
      };

      if (Object.keys(filter).length > 0) {
        queryRequest.filter = filter;
      }

      const queryResponse = await index.query(queryRequest);
      return (queryResponse.matches || []).map((match) => ({
        id: match.id,
        score: match.score || 0,
        metadata: match.metadata || {},
      }));
    } catch (error) {
      console.error(`[VectorService] Pinecone query error: ${error.message}. Falling back to memory store.`);
    }
  }

  // Memory Vector Search with Cosine Similarity and metadata matching
  const results = [];
  for (const [id, vec] of inMemoryVectors.entries()) {
    // Check filters
    let matchesFilter = true;
    if (filter.category && vec.metadata.category !== filter.category) {
      matchesFilter = false;
    }
    if (filter.department && vec.metadata.department !== filter.department) {
      matchesFilter = false;
    }
    if (filter.documentId && vec.metadata.documentId !== filter.documentId) {
      matchesFilter = false;
    }

    if (matchesFilter) {
      const score = cosineSimilarity(queryVector, vec.values);
      results.push({
        id,
        score,
        metadata: vec.metadata,
      });
    }
  }

  // Sort descending by score and slice topK
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
};

/**
 * Delete vectors associated with a document
 * @param {string} documentId
 * @param {string[]} vectorIds
 */
const deleteVectorsByDocumentId = async (documentId, vectorIds = []) => {
  const index = getPineconeIndex();

  if (index && vectorIds.length > 0) {
    try {
      await index.deleteMany(vectorIds);
      console.log(`[VectorService] Deleted ${vectorIds.length} vectors from Pinecone for doc: ${documentId}`);
    } catch (error) {
      console.error(`[VectorService] Pinecone delete error: ${error.message}`);
    }
  }

  // Also remove from in-memory store
  for (const [id, vec] of inMemoryVectors.entries()) {
    if (vec.metadata && vec.metadata.documentId === documentId.toString()) {
      inMemoryVectors.delete(id);
    }
  }

  return true;
};

/**
 * Get vector storage statistics
 */
const getVectorStats = async () => {
  const index = getPineconeIndex();
  if (index) {
    try {
      const stats = await index.describeIndexStats();
      return {
        provider: 'Pinecone',
        totalVectors: stats.totalRecordCount || 0,
        dimension: stats.dimension || 1536,
      };
    } catch (error) {
      console.warn(`[VectorService] Could not fetch Pinecone stats: ${error.message}`);
    }
  }

  return {
    provider: 'In-Memory Vector Store',
    totalVectors: inMemoryVectors.size,
    dimension: 1536,
  };
};

module.exports = {
  upsertVectors,
  queryVectors,
  deleteVectorsByDocumentId,
  getVectorStats,
  cosineSimilarity,
  initializeVectorStore,
};
