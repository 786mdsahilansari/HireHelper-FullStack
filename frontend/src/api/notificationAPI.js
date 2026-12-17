import apiClient from './apiClient';

const API_BASE = '/notifications';

// Get all notifications
export const getNotifications = async () => {
  const response = await apiClient.get(`${API_BASE}`);
  return response.data;
};

// Get unread notification count
export const getUnreadCount = async () => {
  const response = await apiClient.get(`${API_BASE}/unread-count`);
  return response.data;
};

// Mark notification as read
export const markAsRead = async (notificationId) => {
  const response = await apiClient.put(`${API_BASE}/${notificationId}/read`);
  return response.data;
};

// Mark all notifications as read
export const markAllAsRead = async () => {
  const response = await apiClient.put(`${API_BASE}/mark-all-read`);
  return response.data;
};

// Delete notification
export const deleteNotification = async (notificationId) => {
  const response = await apiClient.delete(`${API_BASE}/${notificationId}`);
  return response.data;
};

export default {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification
};

