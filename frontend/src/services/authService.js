import axios from 'axios';
import { API_URL } from '@/utils/api';

// Send OTP for registration
export const preRegister = async (userData) => {
  const response = await axios.post(`${API_URL}/auth/pre-register`, userData);
  return response.data;
};

// Resend OTP
export const resendOtp = async (email) => {
  const response = await axios.post(`${API_URL}/auth/resend-otp`, { email });
  return response.data;
};

// Verify OTP and complete registration
export const verifyOtp = async (otpData) => {
  const response = await axios.post(`${API_URL}/auth/verify-otp`, otpData);
  return response.data;
};

// Login user
export const login = async (credentials) => {
  const response = await axios.post(`${API_URL}/auth/login`, credentials, {
    timeout: 30000,
  });
  return response.data;
};

// Get profile
export const getUserProfile = async (token) => {
  const response = await axios.get(`${API_URL}/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get approved users (Admin only)
export const getApprovedUsers = async (token) => {
  const response = await axios.get(`${API_URL}/auth/users/approved`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Update user role (Admin only)
export const updateUserRole = async (userId, role, token) => {
  const response = await axios.put(
    `${API_URL}/auth/users/${userId}/role`,
    { role },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// Update user permissions (Admin / canManageUsers)
export const updateUserPermissions = async (userId, permissions, token) => {
  const response = await axios.put(
    `${API_URL}/auth/users/${userId}/permissions`,
    { permissions },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// Delete any user (Admin only)
export const deleteUser = async (userId, token) => {
  const response = await axios.delete(`${API_URL}/auth/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Update password (authenticated user)
export const updatePassword = async (passwordData, token) => {
  const response = await axios.put(`${API_URL}/auth/update-password`, passwordData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get all pending users (Admin only)
export const getPendingUsers = async (token) => {
  const response = await axios.get(`${API_URL}/auth/pending-users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Approve a user (Admin only)
export const approveUser = async (userId, token) => {
  const response = await axios.put(
    `${API_URL}/auth/approve/${userId}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// Delete a pending (not approved) user (Admin only)
export const deletePendingUser = async (userId, token) => {
  const response = await axios.delete(`${API_URL}/auth/pending/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};
