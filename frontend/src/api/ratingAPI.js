import apiClient from './apiClient';

const API_BASE = '/ratings';

/**
 * SUBMIT RATING API
 * 
 * @param {Object} ratingData - { taskId, rating, review }
 * @returns {Promise} - { success, message, rating }
 */
export const submitRating = async (ratingData) => {
  const response = await apiClient.post(`${API_BASE}`, ratingData);
  return response.data;
};

/**
 * GET HELPER REVIEWS API
 * 
 * @param {string} helperId - Helper User ID
 * @returns {Promise} - { success, reviews, count }
 */
export const getHelperReviews = async (helperId) => {
  const response = await apiClient.get(`${API_BASE}/helper/${helperId}`);
  return response.data;
};

/**
 * GET USER RATINGS API
 * 
 * @param {string} userId - User ID
 * @returns {Promise} - { averageRating, totalRatings, ratings }
 */
export const getUserRatings = async (userId) => {
  const response = await apiClient.get(`${API_BASE}/user/${userId}`);
  return response.data;
};

export default {
  submitRating,
  getHelperReviews,
  getUserRatings
};
