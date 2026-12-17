import apiClient from './apiClient';

// ==========================================
// CONFIGURATION
// ==========================================

const API_BASE = '/auth';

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

  const response = await apiClient.post(`${API_BASE}/signup`, {
    name: fullName,      // Backend expects "name", frontend sends "fullName"
    email,
    password,
    phone: phone || '',  // Optional phone number
  });
  return response.data;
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
  const response = await apiClient.post(`${API_BASE}/verify-otp`, {
    email,
    otp: otpCode,
  });
  return response.data;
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
  const response = await apiClient.post(`${API_BASE}/resend-otp`, { email });
  return response.data;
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
  const response = await apiClient.post(`${API_BASE}/login`, {
    email,
    password,
  });
  return response.data;
};

/**
 * GET USER PROFILE API
 * 
 * Fetches current user's profile (requires authentication)
 * 
 * @returns {Promise} - { success, user }
 * 
 * Backend endpoint: GET /api/auth/me
 */
export const getProfile = async () => {
  const response = await apiClient.get(`${API_BASE}/me`);
  return response.data;
};

/**
 * LOGOUT API
 * 
 * Logs out current user (mostly client-side with JWT)
 * 
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: POST /api/auth/logout
 */
export const logout = async () => {
  const response = await apiClient.post(`${API_BASE}/logout`);
  return response.data;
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
  const response = await apiClient.post(`${API_BASE}/forgot-password`, { email });
  return response.data;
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
  const response = await apiClient.post(`${API_BASE}/reset-password`, {
    email,
    otp,
    newPassword,
  });
  return response.data;
};

/**
 * UPDATE PROFILE API
 * 
 * Updates user's profile information (name, email, phone, profile picture)
 * 
 * @param {Object} profileData - { name, email, phone, profilePicture }
 * @returns {Promise} - { success, message, user }
 * 
 * Backend endpoint: PUT /api/auth/profile
 */
export const updateProfile = async (profileData) => {
  const response = await apiClient.put(`${API_BASE}/profile`, profileData);
  return response.data;
};

/**
 * REQUEST CHANGE PASSWORD OTP API
 * 
 * Verifies current password and sends OTP to user's email for password change
 * 
 * @param {string} currentPassword - User's current password
 * @returns {Promise} - { success, message, email }
 * 
 * Backend endpoint: POST /api/auth/change-password-otp
 */
export const requestChangePasswordOTP = async (currentPassword) => {
  const response = await apiClient.post(`${API_BASE}/change-password-otp`, { currentPassword });
  return response.data;
};

/**
 * CHANGE PASSWORD API
 * 
 * Changes user's password after OTP verification
 * 
 * @param {string} otp - OTP from email
 * @param {string} newPassword - New password
 * @param {string} confirmPassword - Confirm new password
 * @returns {Promise} - { success, message }
 * 
 * Backend endpoint: POST /api/auth/change-password
 */
export const changePassword = async (otp, newPassword, confirmPassword) => {
  const response = await apiClient.post(`${API_BASE}/change-password`, {
    otp,
    newPassword,
    confirmPassword,
  });
  return response.data;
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


















