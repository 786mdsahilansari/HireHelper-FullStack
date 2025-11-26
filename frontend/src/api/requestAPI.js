/**
 * REQUEST MANAGEMENT API
 * 
 * This file handles all request-related API calls to the backend.
 * Requests are applications to help with tasks created by other users.
 * 
 * Backend URL: http://localhost:5002/api/requests
 */

// ==========================================
// CONFIGURATION
// ==========================================

/**
 * Base URL for request API
 * Change this when deploying to production
 */
const API_BASE_URL = 'http://localhost:5002/api/requests';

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
// REQUEST API FUNCTIONS
// ==========================================

/**
 * CREATE REQUEST API
 * 
 * Sends a request to help with a task
 * 
 * @param {string} taskId - ID of the task to request
 * @param {string} message - Optional message to task owner
 * @returns {Promise} - { success, message, request }
 * 
 * Backend endpoint: POST /api/requests
 */
export const createRequest = async (taskId, message = '') => {
  const response = await apiCall('/', {
    method: 'POST',
    body: JSON.stringify({ taskId, message }),
  });

  return response;
};

/**
 * GET MY REQUESTS API
 * 
 * Fetches all requests sent by the logged-in user
 * 
 * @returns {Promise} - { success, count, requests }
 * 
 * Backend endpoint: GET /api/requests/my-requests
 */
export const getMyRequests = async () => {
  const response = await apiCall('/my-requests', {
    method: 'GET',
  });

  return response;
};

/**
 * GET RECEIVED REQUESTS API
 * 
 * Fetches all requests received on logged-in user's tasks
 * 
 * @returns {Promise} - { success, count, requests }
 * 
 * Backend endpoint: GET /api/requests/received
 */
export const getReceivedRequests = async () => {
  const response = await apiCall('/received', {
    method: 'GET',
  });

  return response;
};

/**
 * UPDATE REQUEST STATUS API
 * 
 * Accept or reject a request (task owner only)
 * 
 * @param {string} requestId - Request ID
 * @param {string} status - 'accepted' or 'rejected'
 * @param {string} rejectionReason - Optional reason for rejection
 * @returns {Promise} - { success, message, request }
 * 
 * Backend endpoint: PUT /api/requests/:id
 */
export const updateRequestStatus = async (requestId, status, rejectionReason = '') => {
  const response = await apiCall(`/${requestId}`, {
    method: 'PUT',
    body: JSON.stringify({ status, rejectionReason }),
  });

  return response;
};

/**
 * CANCEL REQUEST API
 * 
 * Cancel a pending request (applicant only)
 * 
 * @param {string} requestId - Request ID
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: DELETE /api/requests/:id
 */
export const cancelRequest = async (requestId) => {
  const response = await apiCall(`/${requestId}`, {
    method: 'DELETE',
  });

  return response;
};

/**
 * GET TASK REQUESTS API
 * 
 * Get all requests for a specific task (task owner only)
 * 
 * @param {string} taskId - Task ID
 * @returns {Promise} - { success, count, requests }
 * 
 * Backend endpoint: GET /api/requests/task/:taskId
 */
export const getTaskRequests = async (taskId) => {
  const response = await apiCall(`/task/${taskId}`, {
    method: 'GET',
  });

  return response;
};

// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================

export default {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  updateRequestStatus,
  cancelRequest,
  getTaskRequests,
};



