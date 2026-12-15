import axios from 'axios';
import { API_URL } from '@/utils/api';

export const uploadImages = async (formData, token, onUploadProgress) => {
  return await axios.post(`${API_URL}/images/upload`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  });
};

export const getAllImages = async () => {
  const response = await axios.get(`${API_URL}/images/all`);
  return response.data;
};

export const deleteImageById = async (id, token) => {
  const response = await axios.delete(`${API_URL}/images/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const deleteAllImages = async (token) => {
  const response = await axios.delete(`${API_URL}/images/all`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};
