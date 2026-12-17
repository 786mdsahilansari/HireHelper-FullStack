import apiClient from './apiClient';

const apiCall = async (url, options = {}) => {
  const method = options.method || 'GET';
  const response = await apiClient({
    url,
    method,
    data: options.body ? JSON.parse(options.body) : options.data,
    ...options
  });
  return response.data;
};

const API_BASE = '/admin';

export const getDashboardStats = async () => {
  return apiCall(`${API_BASE}/stats`);
};

export const getAllUsers = async (page = 1, limit = 10) => {
  return apiCall(`${API_BASE}/users?page=${page}&limit=${limit}`);
};

export const getAllTasks = async (page = 1, limit = 10) => {
  return apiCall(`${API_BASE}/tasks?page=${page}&limit=${limit}`);
};

export const toggleBlockUser = async (userId) => {
  return apiCall(`${API_BASE}/users/${userId}/block`, {
    method: 'PUT'
  });
};

export const deleteTask = async (taskId) => {
  return apiCall(`${API_BASE}/tasks/${taskId}`, {
    method: 'DELETE'
  });
};

export const getActivityLogs = async (page = 1, limit = 20) => {
  return apiCall(`${API_BASE}/activity-logs?page=${page}&limit=${limit}`);
};

export const getAllRatings = async (page = 1, limit = 10) => {
  return apiCall(`${API_BASE}/ratings?page=${page}&limit=${limit}`);
};

export default {
  getDashboardStats,
  getAllUsers,
  getAllTasks,
  toggleBlockUser,
  deleteTask,
  getActivityLogs,
  getAllRatings
};
