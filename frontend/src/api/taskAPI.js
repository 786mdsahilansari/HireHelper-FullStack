/**
 * TASK MANAGEMENT API
 * 
 * This file handles all task-related API calls to the backend.
 * Tasks are stored in MongoDB instead of localStorage.
 * 
 * Backend URL: http://localhost:5002/api/tasks
 */

// ==========================================
// CONFIGURATION
// ==========================================

/**
 * Base URL for task API
 * Change this when deploying to production
 */
const API_BASE_URL = 'http://localhost:5002/api/tasks';

/**
 * Helper function to get auth token from localStorage
 */
const getAuthToken = () => {
  const token = localStorage.getItem('hirehelper_token');
  if (!token) {
    throw new Error('Not authenticated. Please login first.');
  }
  return token;
};

/**
 * Helper function to make API calls
 * Handles errors and responses consistently
 */
const apiCall = async (endpoint, options = {}) => {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    // If response is not ok, throw error with message from backend
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    // Re-throw error with user-friendly message
    throw new Error(error.message || 'Network error. Please check your connection.');
  }
};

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
  const response = await apiCall('/', {
    method: 'POST',
    body: JSON.stringify(taskData),
  });

  return response;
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
  const response = await apiCall('/my-tasks', {
    method: 'GET',
  });

  return response;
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
  const response = await apiCall(`/${taskId}`, {
    method: 'GET',
  });

  return response;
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
  const response = await apiCall(`/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(updateData),
  });

  return response;
};

/**
 * DELETE TASK API
 * 
 * Deletes a task (only by task owner)
 * 
 * @param {string} taskId - Task ID
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: DELETE /api/tasks/:id
 */
export const deleteTask = async (taskId) => {
  const response = await apiCall(`/${taskId}`, {
    method: 'DELETE',
  });

  return response;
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
  const response = await apiCall('/feed', {
    method: 'GET',
  });

  return response;
};

// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================

export default {
  createTask,
  getMyTasks,
  getFeed,
  getTaskById,
  updateTask,
  deleteTask,
};

