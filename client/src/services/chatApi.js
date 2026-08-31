import api from './api';

export const sendChatMessage = async ({ conversationId, question, filters }) => {
  const response = await api.post('/chat', { conversationId, question, filters });
  return response.data.data;
};

export const getConversations = async () => {
  const response = await api.get('/chat/conversations');
  return response.data.data.conversations;
};

export const getConversationById = async (id) => {
  const response = await api.get(`/chat/conversations/${id}`);
  return response.data.data;
};

export const deleteConversation = async (id) => {
  const response = await api.delete(`/chat/conversations/${id}`);
  return response.data;
};

export const submitFeedback = async ({ messageId, type, comment }) => {
  const response = await api.post('/chat/feedback', { messageId, type, comment });
  return response.data;
};
