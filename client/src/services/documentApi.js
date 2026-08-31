import api from './api';

export const listDocuments = async (params = {}) => {
  const response = await api.get('/documents', { params });
  return response.data.data;
};

export const getDocumentById = async (id) => {
  const response = await api.get(`/documents/${id}`);
  return response.data.data.document;
};

export const uploadDocument = async (formData) => {
  const response = await api.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data.document;
};

export const updateDocument = async (id, data) => {
  const response = await api.put(`/documents/${id}`, data);
  return response.data.data.document;
};

export const deleteDocument = async (id) => {
  const response = await api.delete(`/documents/${id}`);
  return response.data;
};

export const reprocessDocument = async (id) => {
  const response = await api.post(`/documents/${id}/reprocess`);
  return response.data.data;
};
