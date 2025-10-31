/**
 * AUTHENTICATION CONTEXT
 * 
 * This is the central authentication system for your app.
 * It provides authentication state and functions to ALL components.
 * 
 * Think of it as a "global storage" for authentication data that
 * any component can access without passing props.
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { mockLogin, mockSignup, mockVerifyOTP, mockResendOTP, initializeDemoAccount } from '../api/mockAuth';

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
   * 3. Initialize demo account
   */
  useEffect(() => {
    const initializeAuth = () => {
      // Initialize demo account (test@example.com / password123)
      initializeDemoAccount();
      
      // Check for saved token in localStorage
      const savedToken = localStorage.getItem('hirehelper_token');
      const savedUser = localStorage.getItem('hirehelper_user');
      
      if (savedToken && savedUser) {
        // User was previously logged in, restore session
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      
      // Done checking, stop loading
      setLoading(false);
    };

    initializeAuth();
  }, []); // Empty array = run only once on mount

  // ========================================
  // AUTHENTICATION FUNCTIONS
  // ========================================

  /**
   * LOGIN FUNCTION
   * 
   * Called when user submits login form
   * 
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise}
   * 
   * Steps:
   * 1. Call mock API to validate credentials
   * 2. If valid, store token and user data
   * 3. Save to localStorage for persistence
   * 4. Update state (triggers re-render of all components)
   */
  const login = async (email, password) => {
    try {
      // Call mock login API
      const response = await mockLogin(email, password);
      
      // Extract data from response
      const { token: newToken, user: userData } = response;
      
      // Store in state (makes data available to all components)
      setToken(newToken);
      setUser(userData);
      
      // Store in localStorage (survives page refresh)
      localStorage.setItem('hirehelper_token', newToken);
      localStorage.setItem('hirehelper_user', JSON.stringify(userData));
      
      return response;
    } catch (error) {
      // If login fails, throw error so calling component can handle it
      throw error;
    }
  };

  /**
   * SIGNUP FUNCTION
   * 
   * Called when user submits signup form
   * 
   * @param {Object} userData - { fullName, email, password }
   * @returns {Promise}
   * 
   * Steps:
   * 1. Call mock API to create account
   * 2. User is created but NOT logged in yet (needs OTP verification)
   * 3. Returns success message
   */
  const signup = async (userData) => {
    try {
      // Call mock signup API
      const response = await mockSignup(userData);
      
      // Note: We don't set token/user here because email isn't verified yet
      // User will be logged in after OTP verification
      
      return response;
    } catch (error) {
      throw error;
    }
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
   * Steps:
   * 1. Verify the OTP code
   * 2. If valid, mark email as verified
   * 3. Log the user in automatically
   * 4. Store token and user data
   */
  const verifyOTP = async (email, otpCode) => {
    try {
      // Call mock verify OTP API
      const response = await mockVerifyOTP(email, otpCode);
      
      // Extract data
      const { token: newToken, user: userData } = response;
      
      // Log user in after successful verification
      setToken(newToken);
      setUser(userData);
      
      // Save to localStorage
      localStorage.setItem('hirehelper_token', newToken);
      localStorage.setItem('hirehelper_user', JSON.stringify(userData));
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * RESEND OTP FUNCTION
   * 
   * Called when user clicks "Resend" button
   * 
   * @param {string} email 
   * @returns {Promise}
   */
  const resendOTP = async (email) => {
    try {
      const response = await mockResendOTP(email);
      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * LOGOUT FUNCTION
   * 
   * Called when user clicks logout
   * 
   * Steps:
   * 1. Clear all authentication data from state
   * 2. Clear all data from localStorage
   * 3. User is now logged out
   */
  const logout = () => {
    // Clear state
    setUser(null);
    setToken(null);
    
    // Clear localStorage
    localStorage.removeItem('hirehelper_token');
    localStorage.removeItem('hirehelper_user');
  };

  // ========================================
  // COMPUTED VALUES
  // ========================================
  
  /**
   * isAuthenticated: Boolean that tells if user is logged in
   * 
   * true = user is logged in (has token and user data)
   * false = user is NOT logged in
   * 
   * Usage: {isAuthenticated ? <Dashboard /> : <Login />}
   */
  const isAuthenticated = !!token && !!user;

  // ========================================
  // CONTEXT VALUE
  // ========================================
  
  /**
   * This object contains ALL the data and functions
   * that will be available to any component that uses useAuth()
   */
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
  };

  // ========================================
  // RENDER PROVIDER
  // ========================================
  
  /**
   * AuthContext.Provider makes the "value" available to all children
   * 
   * children = Your entire app (all routes and components)
   * 
   * If still loading (checking auth), show loading screen
   * Otherwise, render the app
   */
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


