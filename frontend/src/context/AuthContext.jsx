/**
 * AUTHENTICATION CONTEXT
 * 
 * This is the central authentication system for your app.
 * It provides authentication state and functions to ALL components.
 * 
 * Think of it as a "global storage" for authentication data that
 * any component can access without passing props.
 */

/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useState, useEffect } from 'react';
// Import real API functions (replaced mockAuth)
import * as authAPI from '../api/authAPI';

// ==========================================
// 1. CREATE THE CONTEXT
// ==========================================

/**
 * createContext() creates a "container" to store data
 * This container can be accessed by any component in your app
 */
const AuthContext = createContext(null);

// ==========================================
// 2. CUSTOM HOOK TO USE AUTH
// ==========================================

/**
 * useAuth() is a custom hook to access authentication data
 * 
 * Usage in any component:
 * const { user, login, logout, isAuthenticated } = useAuth();
 * 
 * This is cleaner than using useContext(AuthContext) everywhere
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  // Safety check: make sure useAuth is used inside AuthProvider
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  
  return context;
};

// ==========================================
// 3. AUTH PROVIDER COMPONENT
// ==========================================

/**
 * AuthProvider wraps your entire app and provides authentication
 * 
 * Any component inside <AuthProvider> can access auth data
 */
export const AuthProvider = ({ children }) => {
  
  // ========================================
  // STATE VARIABLES
  // ========================================
  
  /**
   * user: Stores current logged-in user data
   * null = not logged in
   * object = logged in with user details
   */
  const [user, setUser] = useState(null);
  
  /**
   * token: JWT token for API authentication
   * null = not authenticated
   * string = valid token
   */
  const [token, setToken] = useState(null);
  
  /**
   * loading: True while checking authentication on app load
   * Prevents flash of login screen while checking if user is already logged in
   */
  const [loading, setLoading] = useState(true);

  // ========================================
  // INITIALIZATION
  // ========================================
  
  /**
   * useEffect runs when component mounts (app starts)
   * 
   * This checks if user is already logged in:
   * 1. Check localStorage for saved token
   * 2. If found, restore user session
   * 3. Optionally verify token with backend
   */
  useEffect(() => {
    const initializeAuth = async () => {
      // Check for saved token in localStorage
      const savedToken = localStorage.getItem('hirehelper_token');
      const savedUser = localStorage.getItem('hirehelper_user');
      
      if (savedToken && savedUser) {
        try {
          const response = await authAPI.getProfile(savedToken);
          
          // Load profile picture separately from localStorage
          const savedProfilePic = localStorage.getItem('hirehelper_profilePic');
          
          // Merge profile picture with user data
          const userWithProfilePic = {
            ...response.user,
            profilePicture: response.user.profilePicture || savedProfilePic || null
          };
       
          setToken(savedToken);
          setUser(userWithProfilePic);
        } catch {
          localStorage.removeItem('hirehelper_token');
          localStorage.removeItem('hirehelper_user');
          localStorage.removeItem('hirehelper_profilePic');
        }
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, []); 

  // ========================================
  // AUTHENTICATION FUNCTIONS
  // ========================================

  /**
   * LOGIN FUNCTION
   * 
  
    
    @param {string} email 
   @param {string} password 
    @returns {Promise}
  
   */
  const login = async (email, password) => {
    
    const response = await authAPI.login(email, password);
    
    // Extract data from response
    const { token: newToken, user: userData } = response;
    
    // Store in state (makes data available to all components)
    setToken(newToken);
    setUser(userData);
    
    // Store in localStorage (survives page refresh)
    localStorage.setItem('hirehelper_token', newToken);
    
    // Store user data without profile picture to avoid quota issues
    const userDataToStore = {
      ...userData,
      profilePicture: undefined
    };
    localStorage.setItem('hirehelper_user', JSON.stringify(userDataToStore));
    
    // Store profile picture separately if it exists
    if (userData.profilePicture) {
      localStorage.setItem('hirehelper_profilePic', userData.profilePicture);
    }
    
    return response;
  };

  /**
   *SIGNUP FUNCTION
   
   @param {Object} userData - { fullName, email, password, phone }
   * @returns {Promise}

   */
  const signup = async (userData) => {
    // Call REAL signup API (creates user in database, sends OTP email)
    const response = await authAPI.signup(userData);
    
  
    
    return response;
  };

  /**
   * VERIFY OTP FUNCTION
   * 
   * Called when user submits OTP code
   * 
   * @param {string} email 
   * @param {string} otpCode 
   * @returns {Promise}
   * 
   
   */
  const verifyOTP = async (email, otpCode) => {
    // Call REAL verify OTP API (checks OTP in database)
    const response = await authAPI.verifyOTP(email, otpCode);
    
    // Extract data
    const { token: newToken, user: userData } = response;
    
    // Log user in after successful verification
    setToken(newToken);
    setUser(userData);
    
    // Save to localStorage
    localStorage.setItem('hirehelper_token', newToken);
    
    // Store user data without profile picture to avoid quota issues
    const userDataToStore = {
      ...userData,
      profilePicture: undefined
    };
    localStorage.setItem('hirehelper_user', JSON.stringify(userDataToStore));
    
    // Store profile picture separately if it exists
    if (userData.profilePicture) {
      localStorage.setItem('hirehelper_profilePic', userData.profilePicture);
    }
    
    return response;
  };

  /**
   * RESEND OTP FUNCTION

   
   * @param {string} email 
   * @returns {Promise}
   */
  const resendOTP = async (email) => {
    // Call REAL resend OTP API (generates new OTP, sends email)
    const response = await authAPI.resendOTP(email);
    return response;
  };

  /**
   * LOGOUT FUNCTION
  
   */
  const logout = async () => {
    try {
      // Optionally notify backend (with JWT, this is mostly client-side)
      if (token) {
        await authAPI.logout(token);
      }
    } catch {
      // Ignore logout errors, clear local data anyway
    }
    
    // Clear state
    setUser(null);
    setToken(null);
    
    // Clear localStorage
    localStorage.removeItem('hirehelper_token');
    localStorage.removeItem('hirehelper_user');
    localStorage.removeItem('hirehelper_profilePic');
  };

  /**
   * FORGOT PASSWORD FUNCTION
   * 
   * Sends password reset OTP to user's email
   * 
   * @param {string} email - User's email
   * @returns {Promise}
   */
  const forgotPassword = async (email) => {
    const response = await authAPI.forgotPassword(email);
    return response;
  };

  /**
   * RESET PASSWORD FUNCTION
   * 
   * Resets user's password using OTP
   * 
   * @param {string} email - User's email
   * @param {string} otp - OTP from email
   * @param {string} newPassword - New password
   * @returns {Promise}
   */
  const resetPassword = async (email, otp, newPassword) => {
    const response = await authAPI.resetPassword(email, otp, newPassword);
    return response;
  };

  /**
   * UPDATE USER FUNCTION
   * 
   * Updates user data in context and localStorage
   * 
   * @param {Object} userData - Updated user data
   */
  const updateUser = (userData) => {
    setUser(userData);
    
    // Store user data without profile picture to avoid quota issues
    // Profile picture is stored separately in 'hirehelper_profilePic'
    const userDataToStore = {
      ...userData,
      profilePicture: undefined // Don't store large base64 in localStorage
    };
    
    localStorage.setItem('hirehelper_user', JSON.stringify(userDataToStore));
    
    // Store profile picture separately if it exists
    if (userData.profilePicture) {
      localStorage.setItem('hirehelper_profilePic', userData.profilePicture);
    }
  };
 
  const isAuthenticated = !!token && !!user;

  // ========================================
  // CONTEXT VALUE
  // ========================================
  
  
  const value = {
    // State
    user,              // Current user data (or null)
    token,             // Authentication token (or null)
    isAuthenticated,   // Boolean: is user logged in?
    loading,           // Boolean: is auth being checked?
    
    // Functions
    login,             // Function to log in
    signup,            // Function to sign up
    verifyOTP,         // Function to verify OTP
    resendOTP,         // Function to resend OTP
    logout,            // Function to log out
    forgotPassword,    // Function to request password reset
    resetPassword,     // Function to reset password with OTP
    updateUser,        // Function to update user data
  };

  // ========================================
  // RENDER PROVIDER
  // ========================================
  

  if (loading) {
    // Optional: Show a loading spinner while checking authentication
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontSize: '1.5rem',
        color: '#6b7280'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};


