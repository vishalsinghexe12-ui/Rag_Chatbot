const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Feedback = require('../models/Feedback');
const { queryRAGPipeline } = require('./ragService');

/**
 * Handle student chat query
 * @param {Object} params
 * @param {string} params.userId
 * @param {string} params.conversationId - Optional conversation ID
 * @param {string} params.question - The question text
 * @param {Object} params.filters - Category or department filters
 */
const processChatMessage = async ({ userId, conversationId, question, filters = {} }) => {
  if (!question || !question.trim()) {
    const error = new Error('Please provide a question.');
    error.code = 'INVALID_INPUT';
    throw error;
  }

  let conversation;

  // 1. Find or create conversation
  if (conversationId) {
    conversation = await Conversation.findOne({ _id: conversationId, userId });
    if (!conversation) {
      const error = new Error('Conversation not found.');
      error.code = 'RESOURCE_NOT_FOUND';
      throw error;
    }
  } else {
    // Generate clean short title from first 6 words of question
    const titleSnippet = question.trim().split(' ').slice(0, 6).join(' ');
    const title = titleSnippet.length > 40 ? titleSnippet.substring(0, 37) + '...' : titleSnippet;
    conversation = await Conversation.create({
      userId,
      title: title || 'New Conversation',
    });
  }

  // 2. Fetch recent conversation history
  const recentMessages = await Message.find({ conversationId: conversation._id })
    .sort({ createdAt: -1 })
    .limit(8);

  const history = recentMessages.reverse().map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // 3. Save User Message
  const userMessage = await Message.create({
    conversationId: conversation._id,
    userId,
    role: 'user',
    content: question.trim(),
  });

  // 4. Query RAG Pipeline
  const ragResult = await queryRAGPipeline({
    question: question.trim(),
    history,
    filters,
  });

  // 5. Save Assistant Response Message
  const assistantMessage = await Message.create({
    conversationId: conversation._id,
    userId,
    role: 'assistant',
    content: ragResult.answer,
    sources: ragResult.sources,
    confidenceScore: ragResult.confidenceScore,
    status: ragResult.status,
  });

  // 6. Update conversation timestamp
  conversation.updatedAt = new Date();
  await conversation.save();

  return {
    conversationId: conversation._id,
    conversationTitle: conversation.title,
    messageId: assistantMessage._id,
    userMessageId: userMessage._id,
    answer: ragResult.answer,
    sources: ragResult.sources,
    confidenceScore: ragResult.confidenceScore,
    status: ragResult.status,
  };
};

/**
 * Record student feedback on a response
 */
const recordFeedback = async ({ messageId, userId, type, comment = '' }) => {
  const message = await Message.findById(messageId);
  if (!message) {
    const error = new Error('Message not found.');
    error.code = 'RESOURCE_NOT_FOUND';
    throw error;
  }

  // Upsert feedback
  const feedback = await Feedback.findOneAndUpdate(
    { messageId, userId },
    { type, comment, createdAt: new Date() },
    { upsert: true, new: true }
  );

  return feedback;
};

module.exports = {
  processChatMessage,
  recordFeedback,
};
