import { create } from 'zustand';
import {
  sendChatMessage,
  getConversations,
  getConversationById,
  deleteConversation as deleteConvApi,
  submitFeedback as submitFeedbackApi,
} from '../services/chatApi';

export const useChatStore = create((set, get) => ({
  conversations: [],
  currentConversationId: null,
  messages: [],
  isLoadingConversations: false,
  isSendingMessage: false,
  activeSourceModal: null, // Holds source snippet object to view in modal
  selectedCategory: 'All',
  selectedDepartment: 'All',
  error: null,

  // Load user conversation list
  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const convs = await getConversations();
      set({ conversations: convs || [], isLoadingConversations: false });
    } catch (err) {
      set({ isLoadingConversations: false, error: err.message });
    }
  },

  // Load single conversation
  loadConversation: async (id) => {
    set({ isSendingMessage: true, error: null });
    try {
      const data = await getConversationById(id);
      set({
        currentConversationId: id,
        messages: data.messages || [],
        isSendingMessage: false,
      });
    } catch (err) {
      set({ isSendingMessage: false, error: err.message });
    }
  },

  // Start fresh new conversation
  startNewChat: () => {
    set({
      currentConversationId: null,
      messages: [],
      error: null,
    });
  },

  // Send question to RAG pipeline
  sendMessage: async (question) => {
    if (!question || !question.trim()) return;

    const { currentConversationId, messages, selectedCategory, selectedDepartment } = get();

    // Optimistic user message bubble
    const tempUserMessage = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content: question.trim(),
      createdAt: new Date().toISOString(),
    };

    set({
      messages: [...messages, tempUserMessage],
      isSendingMessage: true,
      error: null,
    });

    try {
      const filters = {};
      if (selectedCategory !== 'All') filters.category = selectedCategory;
      if (selectedDepartment !== 'All') filters.department = selectedDepartment;

      const result = await sendChatMessage({
        conversationId: currentConversationId,
        question: question.trim(),
        filters,
      });

      const assistantMessage = {
        _id: result.messageId,
        role: 'assistant',
        content: result.answer,
        sources: result.sources || [],
        confidenceScore: result.confidenceScore,
        status: result.status,
        createdAt: new Date().toISOString(),
      };

      set((state) => ({
        currentConversationId: result.conversationId,
        messages: [...state.messages.filter((m) => m._id !== tempUserMessage._id), tempUserMessage, assistantMessage],
        isSendingMessage: false,
      }));

      // Refresh conversations list in background to update title & timestamp
      get().fetchConversations();
    } catch (err) {
      set({
        isSendingMessage: false,
        error: err.message || 'Failed to get answer from the knowledge base.',
      });
    }
  },

  // Delete conversation
  deleteConversation: async (id) => {
    try {
      await deleteConvApi(id);
      set((state) => ({
        conversations: state.conversations.filter((c) => c._id !== id),
        ...(state.currentConversationId === id && {
          currentConversationId: null,
          messages: [],
        }),
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  // Submit answer feedback
  sendFeedback: async (messageId, type, comment = '') => {
    try {
      await submitFeedbackApi({ messageId, type, comment });
      // Update local message feedback status
      set((state) => ({
        messages: state.messages.map((m) =>
          m._id === messageId ? { ...m, feedbackSubmitted: type } : m
        ),
      }));
    } catch (err) {
      console.error('Feedback error:', err);
    }
  },

  setSelectedCategory: (cat) => set({ selectedCategory: cat }),
  setSelectedDepartment: (dept) => set({ selectedDepartment: dept }),
  setActiveSourceModal: (source) => set({ activeSourceModal: source }),
  closeSourceModal: () => set({ activeSourceModal: null }),
  clearError: () => set({ error: null }),
}));
