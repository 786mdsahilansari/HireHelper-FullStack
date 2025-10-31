/**
 * MOCK AUTHENTICATION API
 * 
 * This file simulates a real backend API.
 * It stores users in localStorage (browser storage) instead of a database.
 * 
 * When the real backend is ready, you'll replace these functions with
 * actual API calls using axios or fetch.
 */

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Get all users from localStorage
 * localStorage is like a small database in your browser
 */
const getUsers = () => {
  const users = localStorage.getItem('hirehelper_users');
  return users ? JSON.parse(users) : [];
};

/**
 * Save users to localStorage
 */
const saveUsers = (users) => {
  localStorage.setItem('hirehelper_users', JSON.stringify(users));
};

/**
 * Generate a fake JWT token
 * In real app, backend generates this
 */
const generateToken = (userId) => {
  return `fake-jwt-token-${userId}-${Date.now()}`;
};

/**
 * Generate a random 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ==========================================
// MOCK API FUNCTIONS
// ==========================================

/**
 * MOCK LOGIN API
 * 
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise} - Returns user data and token
 * 
 * How it works:
 * 1. Simulates network delay (1 second)
 * 2. Checks if user exists in localStorage
 * 3. Validates password
 * 4. Returns token and user data if valid
 */
export const mockLogin = async (email, password) => {
  // Simulate network delay (1 second)
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Get all users from storage
  const users = getUsers();
  
  // Find user with matching email
  const user = users.find(u => u.email === email);

  // Check if user exists
  if (!user) {
    throw new Error('User not found. Please sign up first.');
  }

  // Check if password matches
  if (user.password !== password) {
    throw new Error('Invalid password');
  }

  // Generate token
  const token = generateToken(user.id);

  // Return successful login response
  return {
    success: true,
    token: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    }
  };
};

/**
 * MOCK SIGNUP API
 * 
 * @param {Object} userData - User registration data
 * @returns {Promise} - Returns user data and OTP
 * 
 * How it works:
 * 1. Simulates network delay
 * 2. Checks if email already exists
 * 3. Creates new user with unique ID
 * 4. Stores user in localStorage
 * 5. Generates OTP for verification
 */
export const mockSignup = async (userData) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  const { fullName, email, password } = userData;
  
  // Get existing users
  const users = getUsers();

  // Check if email already exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    throw new Error('Email already registered. Please login.');
  }

  // Create new user object
  const newUser = {
    id: Date.now(), // Use timestamp as unique ID
    name: fullName,
    email: email,
    password: password, // In real app, this would be hashed!
    verified: false, // Email not verified yet
    createdAt: new Date().toISOString()
  };

  // Add to users array
  users.push(newUser);
  
  // Save to localStorage
  saveUsers(users);

  // Generate OTP
  const otp = generateOTP();
  
  // Store OTP in localStorage (with expiration)
  const otpData = {
    email: email,
    code: otp,
    expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes from now
  };
  localStorage.setItem('hirehelper_otp', JSON.stringify(otpData));

  // Log OTP to console (in real app, this would be sent via email/SMS)
  console.log('=================================');
  console.log('📧 OTP SENT (Check Console)');
  console.log('Email:', email);
  console.log('OTP Code:', otp);
  console.log('Valid for: 5 minutes');
  console.log('=================================');

  // Return response
  return {
    success: true,
    message: 'Account created successfully. Please verify OTP.',
    email: email,
    // In real app, OTP wouldn't be returned in response
    // For testing purposes, we'll return it
    otpCode: otp
  };
};

/**
 * MOCK OTP VERIFICATION API
 * 
 * @param {string} email - User's email
 * @param {string} otpCode - 6-digit OTP code
 * @returns {Promise} - Returns token and user data
 * 
 * How it works:
 * 1. Retrieves stored OTP from localStorage
 * 2. Checks if OTP matches
 * 3. Checks if OTP is expired
 * 4. Marks user as verified
 * 5. Returns token for authentication
 */
export const mockVerifyOTP = async (email, otpCode) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Get stored OTP
  const otpData = localStorage.getItem('hirehelper_otp');
  
  if (!otpData) {
    throw new Error('No OTP found. Please request a new one.');
  }

  const { email: storedEmail, code: storedCode, expiresAt } = JSON.parse(otpData);

  // Check if email matches
  if (storedEmail !== email) {
    throw new Error('Email mismatch');
  }

  // Check if OTP is expired
  if (Date.now() > expiresAt) {
    throw new Error('OTP expired. Please request a new one.');
  }

  // Check if OTP matches
  if (storedCode !== otpCode) {
    throw new Error('Invalid OTP code');
  }

  // OTP is valid! Mark user as verified
  const users = getUsers();
  const userIndex = users.findIndex(u => u.email === email);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }

  // Update user verification status
  users[userIndex].verified = true;
  saveUsers(users);

  // Clear OTP from storage (one-time use)
  localStorage.removeItem('hirehelper_otp');

  // Generate token
  const token = generateToken(users[userIndex].id);

  // Return success response
  return {
    success: true,
    token: token,
    user: {
      id: users[userIndex].id,
      name: users[userIndex].name,
      email: users[userIndex].email,
      verified: true
    }
  };
};

/**
 * MOCK RESEND OTP API
 * 
 * @param {string} email - User's email
 * @returns {Promise} - Returns new OTP
 * 
 * Generates and stores a new OTP
 */
export const mockResendOTP = async (email) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Generate new OTP
  const otp = generateOTP();
  
  // Store OTP with new expiration
  const otpData = {
    email: email,
    code: otp,
    expiresAt: Date.now() + 5 * 60 * 1000
  };
  localStorage.setItem('hirehelper_otp', JSON.stringify(otpData));

  // Log to console
  console.log('=================================');
  console.log('📧 NEW OTP SENT (Check Console)');
  console.log('Email:', email);
  console.log('OTP Code:', otp);
  console.log('Valid for: 5 minutes');
  console.log('=================================');

  return {
    success: true,
    message: 'OTP resent successfully',
    otpCode: otp // For testing
  };
};

/**
 * MOCK GET USER PROFILE API
 * 
 * @param {string} token - JWT token
 * @returns {Promise} - Returns user data
 * 
 * Validates token and returns user data
 */
export const mockGetProfile = async (token) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Extract user ID from token (in real app, backend validates this)
  const userId = token.split('-')[3];

  // Get users
  const users = getUsers();
  const user = users.find(u => u.id.toString() === userId);

  if (!user) {
    throw new Error('Invalid token');
  }

  return {
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      verified: user.verified
    }
  };
};

// ==========================================
// DEMO ACCOUNT (For Testing)
// ==========================================

/**
 * Initialize demo account on first load
 * Email: test@example.com
 * Password: password123
 */
export const initializeDemoAccount = () => {
  const users = getUsers();
  
  // Check if demo account already exists
  const demoExists = users.find(u => u.email === 'test@example.com');
  
  if (!demoExists) {
    const demoUser = {
      id: 1,
      name: 'Demo User',
      email: 'test@example.com',
      password: 'password123',
      verified: true,
      createdAt: new Date().toISOString()
    };
    
    users.push(demoUser);
    saveUsers(users);
    
    console.log('=================================');
    console.log('✅ Demo account initialized!');
    console.log('Email: test@example.com');
    console.log('Password: password123');
    console.log('=================================');
  }
};


