const { generateEmbedding, generateBatchEmbeddings } = require('../rag/embedder');

const createEmbedding = async (text) => {
  return await generateEmbedding(text);
};

const createBatchEmbeddings = async (texts) => {
  return await generateBatchEmbeddings(texts);
};

module.exports = {
  createEmbedding,
  createBatchEmbeddings,
};
