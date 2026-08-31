import api from './api';

export const getAdminStats = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data.data.stats;
};

export const getAdminAnalytics = async () => {
  const response = await api.get('/admin/analytics');
  return response.data.data.analytics;
};

export const listAdminUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data.data;
};
