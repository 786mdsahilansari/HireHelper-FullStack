import apiClient from './apiClient';

// ==========================================
// CONFIGURATION
// ==========================================

const API_BASE = '/requests';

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
  const response = await apiClient.post(`${API_BASE}`, { taskId, message });
  return response.data;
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
  const response = await apiClient.get(`${API_BASE}/my-requests`);
  return response.data;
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
  const response = await apiClient.get(`${API_BASE}/received`);
  return response.data;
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
  const response = await apiClient.put(`${API_BASE}/${requestId}`, { status, rejectionReason });
  return response.data;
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
  const response = await apiClient.delete(`${API_BASE}/${requestId}`);
  return response.data;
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
  const response = await apiClient.get(`${API_BASE}/task/${taskId}`);
  return response.data;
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



