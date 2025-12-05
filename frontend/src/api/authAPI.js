/**
 * REAL AUTHENTICATION API
 * 
 * This file makes actual HTTP requests to the backend server.
 * It replaces mockAuth.js with real API calls.
 * 
 * Backend URL: http://localhost:5002/api/auth
 */

// ==========================================
// CONFIGURATION
// ==========================================

/**
 * Base URL for backend API
 * Change this when deploying to production
 */
const API_BASE_URL = 'http://localhost:5002/api/auth';

/**
 * Helper function to make API calls
 * Handles errors and responses consistently
 */
const apiCall = async (endpoint, options = {}) => {
  try {
    // Merge headers correctly - options.headers should override defaults
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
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
// AUTHENTICATION API FUNCTIONS
// ==========================================

/**
 * SIGNUP API
 * 
 * Registers a new user and sends OTP to their email
 * 
 * @param {Object} userData - { fullName, email, password, phone }
 * @returns {Promise} - { success, message, userId, email }
 * 
 * Backend endpoint: POST /api/auth/signup
 */
export const signup = async (userData) => {
  const { fullName, email, password, phone } = userData;

  const response = await apiCall('/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: fullName,      // Backend expects "name", frontend sends "fullName"
      email,
      password,
      phone: phone || '',  // Optional phone number
    }),
  });

  return response;
};

/**
 * VERIFY OTP API
 * 
 * Verifies the OTP sent to user's email and logs them in
 * 
 * @param {string} email - User's email
 * @param {string} otpCode - 6-digit OTP from email
 * @returns {Promise} - { success, message, token, user }
 * 
 * Backend endpoint: POST /api/auth/verify-otp
 */
export const verifyOTP = async (email, otpCode) => {
  const response = await apiCall('/verify-otp', {
    method: 'POST',
    body: JSON.stringify({
      email,
      otp: otpCode,
    }),
  });

  return response;
};

/**
 * RESEND OTP API
 * 
 * Sends a new OTP to user's email
 * 
 * @param {string} email - User's email
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: POST /api/auth/resend-otp
 */
export const resendOTP = async (email) => {
  const response = await apiCall('/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

  return response;
};

/**
 * LOGIN API
 * 
 * Logs in existing user with email and password
 * 
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise} - { success, message, token, user }
 * 
 * Backend endpoint: POST /api/auth/login
 */
export const login = async (email, password) => {
  const response = await apiCall('/login', {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
    }),
  });

  return response;
};

/**
 * GET USER PROFILE API
 * 
 * Fetches current user's profile (requires authentication)
 * 
 * @param {string} token - JWT token
 * @returns {Promise} - { success, user }
 * 
 * Backend endpoint: GET /api/auth/me
 */
export const getProfile = async (token) => {
  const response = await apiCall('/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response;
};

/**
 * LOGOUT API
 * 
 * Logs out current user (mostly client-side with JWT)
 * 
 * @param {string} token - JWT token
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: POST /api/auth/logout
 */
export const logout = async (token) => {
  const response = await apiCall('/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response;
};

/**
 * FORGOT PASSWORD API
 * 
 * Sends password reset OTP to user's email
 * 
 * @param {string} email - User's email
 * @returns {Promise} - { success, message, email }
 * 
 * Backend endpoint: POST /api/auth/forgot-password
 */
export const forgotPassword = async (email) => {
  const response = await apiCall('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

  return response;
};

/**
 * RESET PASSWORD API
 * 
 * Resets user's password using OTP
 * 
 * @param {string} email - User's email
 * @param {string} otp - OTP from email
 * @param {string} newPassword - New password
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: POST /api/auth/reset-password
 */
export const resetPassword = async (email, otp, newPassword) => {
  const response = await apiCall('/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      email,
      otp,
      newPassword,
    }),
  });

  return response;
};

/**
 * UPDATE PROFILE API
 * 
 * Updates user's profile information (name, email, phone, profile picture)
 * 
 * @param {string} token - JWT token
 * @param {Object} profileData - { name, email, phone, profilePicture }
 * @returns {Promise} - { success, message, user }
 * 
 * Backend endpoint: PUT /api/auth/profile
 */
export const updateProfile = async (token, profileData) => {
  const response = await apiCall('/profile', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  return response;
};

/**
 * REQUEST CHANGE PASSWORD OTP API
 * 
 * Verifies current password and sends OTP to user's email for password change
 * 
 * @param {string} token - JWT token
 * @param {string} currentPassword - User's current password
 * @returns {Promise} - { success, message, email }
 * 
 * Backend endpoint: POST /api/auth/change-password-otp
 */
export const requestChangePasswordOTP = async (token, currentPassword) => {
  const response = await apiCall('/change-password-otp', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword }),
  });

  return response;
};

/**
 * CHANGE PASSWORD API
 * 
 * Changes user's password after OTP verification
 * 
 * @param {string} token - JWT token
 * @param {string} otp - OTP from email
 * @param {string} newPassword - New password
 * @param {string} confirmPassword - Confirm new password
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: POST /api/auth/change-password
 */
export const changePassword = async (token, otp, newPassword, confirmPassword) => {
  const response = await apiCall('/change-password', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      otp,
      newPassword,
      confirmPassword,
    }),
  });

  return response;
};

// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================

export default {
  signup,
  verifyOTP,
  resendOTP,
  login,
  getProfile,
  logout,
  forgotPassword,
  resetPassword,
  updateProfile,
  requestChangePasswordOTP,
  changePassword,
};


















