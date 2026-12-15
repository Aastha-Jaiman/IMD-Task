import axios from 'axios';
import { API_URL } from '@/utils/api';

export const getPendingUsers = async (token) => {
  return await axios.get(`${API_URL}/auth/pending-users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const approveUser = async (userId, token) => {
  return await axios.put(
    `${API_URL}/auth/approve/${userId}`,
    {},
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
};

export const deletePendingUser = async (userId, token) => {
  const response = await axios.delete(`${API_URL}/auth/pending/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
