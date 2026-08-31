const { retrieveRelevantChunks } = require('../rag/retriever');
const config = require('../config/env');

/**
 * Execute semantic retrieval and determine confidence state
 * @param {string} question
 * @param {Object} options
 */
const searchKnowledgeBase = async (question, options = {}) => {
  const result = await retrieveRelevantChunks(question, options);
  const threshold = options.similarityThreshold || config.similarityThreshold || 0.30;

  // Filter chunks exceeding similarity threshold
  const qualifyingChunks = result.chunks.filter((c) => c.score >= threshold);

  let state = 'ANSWERED';
  if (qualifyingChunks.length === 0) {
    state = 'NO_RELEVANT_INFORMATION';
  } else if (result.highestScore < threshold + 0.15) {
    state = 'LOW_CONFIDENCE';
  }

  return {
    chunks: qualifyingChunks.length > 0 ? qualifyingChunks : (result.chunks.slice(0, 2)),
    hasContext: qualifyingChunks.length > 0 || (result.chunks.length > 0 && result.highestScore >= 0.25),
    state: qualifyingChunks.length > 0 ? state : 'NO_RELEVANT_INFORMATION',
    highestScore: result.highestScore,
    averageScore: result.averageScore,
  };
};

module.exports = {
  searchKnowledgeBase,
};
