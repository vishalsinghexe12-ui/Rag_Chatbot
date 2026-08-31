import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // Initialize and check existing session
  initAuth: async () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('college_rag_token');
    const savedUser = localStorage.getItem('college_rag_user');

    if (token && savedUser) {
      try {
        set({
          token,
          user: JSON.parse(savedUser),
          isAuthenticated: true,
          isLoading: false,
        });

        // Verify token with backend
        const response = await api.get('/auth/me');
        if (response.data?.data?.user) {
          const freshUser = response.data.data.user;
          localStorage.setItem('college_rag_user', JSON.stringify(freshUser));
          set({ user: freshUser });
        }
      } catch (err) {
        console.warn('Session expired or invalid, logging out.');
        get().logout();
      }
    } else {
      set({ isLoading: false });
    }
  },

  // Login
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data.data;

      localStorage.setItem('college_rag_token', token);
      localStorage.setItem('college_rag_user', JSON.stringify(user));

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return user;
    } catch (err) {
      set({
        isLoading: false,
        error: err.message || 'Login failed.',
      });
      throw err;
    }
  },

  // Register
  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/register', userData);
      const { user, token } = response.data.data;

      localStorage.setItem('college_rag_token', token);
      localStorage.setItem('college_rag_user', JSON.stringify(user));

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return user;
    } catch (err) {
      set({
        isLoading: false,
        error: err.message || 'Registration failed.',
      });
      throw err;
    }
  },

  // Logout
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('college_rag_token');
      localStorage.removeItem('college_rag_user');
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
