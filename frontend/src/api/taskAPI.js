import apiClient from './apiClient';

const API_BASE = '/tasks';

// ==========================================
// TASK API FUNCTIONS
// ==========================================

/**
 * CREATE TASK API
 * 
 * Creates a new task in the database
 * 
 * @param {Object} taskData - Task information
 * @param {string} taskData.title - Task title
 * @param {string} taskData.description - Task description
 * @param {string} taskData.location - Task location
 * @param {string} taskData.startDate - Start date (YYYY-MM-DD)
 * @param {string} taskData.startTime - Start time (HH:MM)
 * @param {string} taskData.endDate - End date (optional)
 * @param {string} taskData.endTime - End time (optional)
 * @param {string} taskData.category - Task category (optional)
 * @param {string} taskData.imageUrl - Task image as base64 or URL (optional)
 * @returns {Promise} - { success, message, task }
 * 
 * Backend endpoint: POST /api/tasks
 */
export const createTask = async (taskData) => {
  const response = await apiClient.post(`${API_BASE}`, taskData);
  return response.data;
};

/**
 * GET MY TASKS API
 * 
 * Fetches all tasks created by the logged-in user
 * 
 * @returns {Promise} - { success, count, tasks }
 * 
 * Backend endpoint: GET /api/tasks/my-tasks
 */
export const getMyTasks = async () => {
  const response = await apiClient.get(`${API_BASE}/my-tasks`);
  return response.data;
};

/**
 * GET TASK BY ID API
 * 
 * Fetches a single task by its ID
 * 
 * @param {string} taskId - Task ID
 * @returns {Promise} - { success, task }
 * 
 * Backend endpoint: GET /api/tasks/:id
 */
export const getTaskById = async (taskId) => {
  const response = await apiClient.get(`${API_BASE}/${taskId}`);
  return response.data;
};

/**
 * UPDATE TASK API
 * 
 * Updates an existing task (only by task owner)
 * 
 * @param {string} taskId - Task ID
 * @param {Object} updateData - Fields to update
 * @returns {Promise} - { success, message, task }
 * 
 * Backend endpoint: PUT /api/tasks/:id
 */
export const updateTask = async (taskId, updateData) => {
  const response = await apiClient.put(`${API_BASE}/${taskId}`, updateData);
  return response.data;
};

/**
 * COMPLETE TASK API
 * 
 * Marks a task as completed (only by task owner)
 * 
 * @param {string} taskId - Task ID
 * @returns {Promise} - { success, message, task }
 */
export const completeTask = async (taskId) => {
  const response = await apiClient.put(`${API_BASE}/${taskId}/complete`);
  return response.data;
};

/**
 * GET FEED API
 * 
 * Fetches all tasks created by OTHER users (not the logged-in user)
 * Shows tasks available for helping
 * 
 * @returns {Promise} - { success, count, tasks }
 * 
 * Backend endpoint: GET /api/tasks/feed
 */
export const getFeed = async () => {
  const response = await apiClient.get(`${API_BASE}/feed`);
  return response.data;
};

/**
 * GET NEARBY TASKS API
 * 
 * Fetches tasks within a certain distance from coordinates
 * 
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {number} distance - Distance in km
 * @returns {Promise} - { success, count, tasks }
 */
export const getNearbyTasks = async (lat, lng, distance = 10) => {
  const response = await apiClient.get(`${API_BASE}/nearby`, {
    params: { lat, lng, distance }
  });
  return response.data;
};

// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================

export const deleteTask = async (taskId) => {
  const response = await apiClient.delete(`${API_BASE}/${taskId}`);
  return response.data;
};

export default {
  createTask,
  getMyTasks,
  getFeed,
  getNearbyTasks,
  getTaskById,
  updateTask,
  completeTask,
  deleteTask,
};

