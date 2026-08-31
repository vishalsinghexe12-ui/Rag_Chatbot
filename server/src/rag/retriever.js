const { generateEmbedding } = require('./embedder');
const { queryVectors } = require('../services/vectorService');
const config = require('../config/env');

/**
 * Retrieve top relevant document chunks for a given user question
 * @param {string} question
 * @param {Object} options { topK, category, department }
 * @returns {Promise<{chunks: Array, averageScore: number, highestScore: number}>}
 */
const retrieveRelevantChunks = async (question, options = {}) => {
  const queryEmbedding = await generateEmbedding(question);

  const filter = {};
  if (options.category && options.category !== 'All') {
    filter.category = options.category;
  }
  if (options.department && options.department !== 'All') {
    filter.department = options.department;
  }

  const matches = await queryVectors(queryEmbedding, {
    topK: options.topK || config.topK || 4,
    filter,
  });

  if (!matches || matches.length === 0) {
    return {
      chunks: [],
      averageScore: 0,
      highestScore: 0,
    };
  }

  const scores = matches.map((m) => m.score);
  const highestScore = Math.max(...scores);
  const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  const chunks = matches.map((m) => ({
    vectorId: m.id,
    score: parseFloat((m.score || 0).toFixed(4)),
    content: m.metadata.content || '',
    pageNumber: m.metadata.pageNumber || 1,
    documentId: m.metadata.documentId || '',
    documentName: m.metadata.documentTitle || m.metadata.fileName || 'Official College Document',
    category: m.metadata.category || 'General',
    department: m.metadata.department || 'General College',
  }));

  return {
    chunks,
    averageScore,
    highestScore,
  };
};

module.exports = {
  retrieveRelevantChunks,
};
