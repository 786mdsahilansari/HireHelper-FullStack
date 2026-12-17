import apiClient from './apiClient';

const API_BASE = '/payments';

/**
 * CREATE CHECKOUT SESSION
 * 
 * Initiates a Stripe Checkout session for a completed task
 * 
 * @param {string} taskId - Task ID
 * @returns {Promise} - { success, url }
 */
export const createCheckoutSession = async (taskId) => {
      const response = await apiClient.post(`${API_BASE}/create-checkout-session`, { taskId });
      return response.data;
};

/**
 * VERIFY PAYMENT
 * 
 * Simple verification step after returning from Stripe success_url
 * 
 * @param {string} taskId - Task ID
 * @returns {Promise} - { success, message }
 */
export const verifyPayment = async (taskId) => {
      const response = await apiClient.post(`${API_BASE}/verify`, { taskId });
      return response.data;
};

export default {
      createCheckoutSession,
      verifyPayment
};
