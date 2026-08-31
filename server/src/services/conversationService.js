const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

/**
 * Get all conversations for a user
 */
const getUserConversations = async (userId) => {
  return await Conversation.find({ userId }).sort({ updatedAt: -1 });
};

/**
 * Get single conversation by ID with its messages
 */
const getConversationWithMessages = async (conversationId, userId) => {
  const conversation = await Conversation.findOne({ _id: conversationId, userId });
  if (!conversation) {
    const error = new Error('Conversation not found.');
    error.code = 'RESOURCE_NOT_FOUND';
    throw error;
  }

  const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
  return { conversation, messages };
};

/**
 * Create a new conversation
 */
const createConversation = async (userId, title = 'New Conversation') => {
  return await Conversation.create({
    userId,
    title,
  });
};

/**
 * Delete a conversation and all its messages
 */
const deleteConversation = async (conversationId, userId) => {
  const conversation = await Conversation.findOneAndDelete({ _id: conversationId, userId });
  if (!conversation) {
    const error = new Error('Conversation not found.');
    error.code = 'RESOURCE_NOT_FOUND';
    throw error;
  }

  await Message.deleteMany({ conversationId });
  return true;
};

module.exports = {
  getUserConversations,
  getConversationWithMessages,
  createConversation,
  deleteConversation,
};
