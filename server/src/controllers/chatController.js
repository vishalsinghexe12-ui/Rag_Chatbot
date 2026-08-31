const chatService = require('../services/chatService');
const conversationService = require('../services/conversationService');

const sendChatMessage = async (req, res, next) => {
  try {
    const { conversationId, question, filters } = req.body;
    const userId = req.user._id;

    const result = await chatService.processChatMessage({
      userId,
      conversationId,
      question,
      filters,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getConversations = async (req, res, next) => {
  try {
    const conversations = await conversationService.getUserConversations(req.user._id);
    res.status(200).json({
      success: true,
      data: { conversations },
    });
  } catch (error) {
    next(error);
  }
};

const getConversationById = async (req, res, next) => {
  try {
    const result = await conversationService.getConversationWithMessages(
      req.params.id,
      req.user._id
    );
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteConversation = async (req, res, next) => {
  try {
    await conversationService.deleteConversation(req.params.id, req.user._id);
    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const submitFeedback = async (req, res, next) => {
  try {
    const { messageId, type, comment } = req.body;
    const result = await chatService.recordFeedback({
      messageId,
      userId: req.user._id,
      type,
      comment,
    });
    res.status(200).json({
      success: true,
      message: 'Feedback submitted.',
      data: { feedback: result },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendChatMessage,
  getConversations,
  getConversationById,
  deleteConversation,
  submitFeedback,
};
