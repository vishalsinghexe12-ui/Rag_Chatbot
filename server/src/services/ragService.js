const { searchKnowledgeBase } = require('./retrievalService');
const { buildRAGMessages } = require('../rag/promptBuilder');
const { generateAnswer } = require('./aiService');

/**
 * Execute full RAG Query Pipeline
 * @param {Object} params
 * @param {string} params.question - The student's question
 * @param {Array} params.history - Previous messages in the conversation
 * @param {Object} params.filters - Category or department filters
 */
const queryRAGPipeline = async ({ question, history = [], filters = {} }) => {
  // 1. Retrieve relevant chunks from Vector Database
  const retrievalResult = await searchKnowledgeBase(question, filters);
  const { chunks, state, highestScore } = retrievalResult;

  // 2. Handle Unknown Question / No Relevant Information
  if (state === 'NO_RELEVANT_INFORMATION' || !chunks || chunks.length === 0) {
    return {
      answer:
        "I couldn't find reliable information about this in the college knowledge base. Please contact the college administration or try asking about another topic.",
      sources: [],
      confidenceScore: highestScore || 0,
      status: 'NO_RELEVANT_INFORMATION',
    };
  }

  // 3. Build Prompt with Strict Grounding Guardrails & History
  const messages = buildRAGMessages({
    question,
    chunks,
    history,
  });

  // 4. Generate Answer with LLM
  const answer = await generateAnswer(messages);

  // 5. Format and Deduplicate Sources
  const seenSources = new Set();
  const sources = [];

  for (const chunk of chunks) {
    const key = `${chunk.documentName}-p${chunk.pageNumber}`;
    if (!seenSources.has(key)) {
      seenSources.add(key);
      sources.push({
        documentId: chunk.documentId,
        documentName: chunk.documentName,
        page: chunk.pageNumber,
        snippet: chunk.content.length > 250 ? chunk.content.substring(0, 250) + '...' : chunk.content,
        category: chunk.category,
        score: chunk.score,
      });
    }
  }

  return {
    answer,
    sources,
    confidenceScore: highestScore,
    status: state,
  };
};

module.exports = {
  queryRAGPipeline,
};
