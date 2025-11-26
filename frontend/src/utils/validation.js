

/**
 * Validate email format using regex
 
 * @param {string} email - Email address to validate
 * @returns {boolean} - true if valid, false if invalid

 */
export const validateEmail = (email) => {
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  return emailRegex.test(email);
};

/**
 * Get email validation message
 * 
 * @param {string} email 
 * @returns {string|null} - Error message or null if valid
 */
export const getEmailError = (email) => {
  if (!email) {
    return 'Email is required';
  }
  
  if (!email.includes('@')) {
    return 'Email must contain @ symbol';
  }
  
  if (!validateEmail(email)) {
    return 'Please enter a valid email address';
  }
  
  return null; // No error, email is valid
};

// ==========================================
// PASSWORD VALIDATION
// ==========================================

/**

 * @param {string} password 
 * @returns {object} - { strength: 'weak'|'medium'|'strong', score: 0-100 }

 */
export const calculatePasswordStrength = (password) => {
  if (!password) {
    return { strength: 'none', score: 0, color: '#e5e7eb' };
  }

  let score = 0;

  // Length score (up to 40 points)
  // Short password = weak, longer = stronger
  const lengthScore = Math.min(password.length * 4, 40);
  score += lengthScore;

  // Has lowercase letters? (+10 points)
  if (/[a-z]/.test(password)) {
    score += 10;
  }

  // Has uppercase letters? (+15 points)
  if (/[A-Z]/.test(password)) {
    score += 15;
  }

  // Has numbers? (+15 points)
  if (/\d/.test(password)) {
    score += 15;
  }

  // Has special characters? (+20 points)
  // Special chars: !@#$%^&*()_+-=[]{}|;:,.<>?
  if (/[^A-Za-z0-9]/.test(password)) {
    score += 20;
  }

  // Determine strength level based on score
  let strength, color;
  
  if (score < 30) {
    strength = 'weak';
    color = '#ef4444'; // Red
  } else if (score < 60) {
    strength = 'medium';
    color = '#f59e0b'; // Orange/Yellow
  } else {
    strength = 'strong';
    color = '#10b981'; // Green
  }

  return { strength, score, color };
};

/**
 * Get password validation requirements
 * 
 * @param {string} password 
 * @returns {object} - Object with requirement checks

 */
export const getPasswordRequirements = (password) => {
  return {
    minLength: password.length >= 6,
    hasNumber: /\d/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
  };
};

/**
 * Get password validation error
 * 
 * @param {string} password 
 * @returns {string|null} - Error message or null if valid
 */
export const getPasswordError = (password) => {
  if (!password) {
    return 'Password is required';
  }
  
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  
  return null; // No error
};

// ==========================================
// NAME VALIDATION
// ==========================================

/**
 * Validate full name
 * 
 * @param {string} name 
 * @returns {string|null} - Error message or null if valid
 */
export const getNameError = (name) => {
  if (!name) {
    return 'Name is required';
  }
  
  if (name.trim().length < 2) {
    return 'Name must be at least 2 characters';
  }
  
  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return 'Name can only contain letters and spaces';
  }
  
  return null;
};

// ==========================================
// GENERAL VALIDATION
// ==========================================

/**
 * Check if field is empty
 * 
 * @param {string} value 
 * @returns {boolean}
 */
export const isEmpty = (value) => {
  return !value || value.trim() === '';
};

/**
 * Check if passwords match
 * 
 * @param {string} password 
 * @param {string} confirmPassword 
 * @returns {boolean}
 */
export const passwordsMatch = (password, confirmPassword) => {
  return password === confirmPassword;
};




