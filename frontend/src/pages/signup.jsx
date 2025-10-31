import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { validateEmail, calculatePasswordStrength, getPasswordRequirements, getNameError } from '../utils/validation';
import './signup.css';

const SignUp = () => {
  const navigate = useNavigate();
  const { signup: authSignup } = useAuth(); // Get signup function from context
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true
    });
    
    // Validate name
    const nameError = getNameError(formData.fullName);
    if (nameError) {
      toast.error(nameError);
      return;
    }
    
    // Validate email
    if (!validateEmail(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    
    // Validate password
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    // Check password match
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }
    
    // Set loading state
    setLoading(true);
    
    // Show loading toast
    toast.loading('Creating account...', { id: 'signup' });
    
    try {
      // Call signup function from AuthContext
      // This will create the user and generate OTP
      const response = await authSignup({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password
      });
      
      // Success! Account created
      toast.success('Account created! Please verify OTP', { id: 'signup' });
      
      // Show OTP in console (for testing - in real app, sent via email)
      console.log('OTP Code:', response.otpCode);
      
      // Navigate to OTP verification page
      setTimeout(() => {
        navigate('/verify-otp', { 
          state: { 
            email: formData.email,
            from: 'signup'
          } 
        });
      }, 1000);
      
    } catch (error) {
      // Signup failed - show error
      toast.error(error.message || 'Signup failed. Please try again.', { id: 'signup' });
      setLoading(false);
    }
  };
  
  // Mark field as touched when user leaves it
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };
  
  // Calculate password strength
  const passwordStrength = calculatePasswordStrength(formData.password);
  const passwordReqs = getPasswordRequirements(formData.password);
  
  // Validation checks
  const isNameValid = formData.fullName && !getNameError(formData.fullName);
  const isNameInvalid = touched.fullName && formData.fullName && getNameError(formData.fullName);
  
  const isEmailValid = formData.email && validateEmail(formData.email);
  const isEmailInvalid = touched.email && formData.email && !validateEmail(formData.email);
  
  const isPasswordValid = formData.password && formData.password.length >= 6;
  const isPasswordInvalid = touched.password && formData.password && formData.password.length < 6;
  
  const isConfirmPasswordValid = formData.confirmPassword && formData.password === formData.confirmPassword;
  const isConfirmPasswordInvalid = touched.confirmPassword && formData.confirmPassword && formData.password !== formData.confirmPassword;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const location = useLocation();
  const fromLogin = location.state?.from === 'login';

  const pageVariants = {
    initial: {
      opacity: 0,
    },
    animate: {
      opacity: 1,
    },
    exit: {
      opacity: 0,
    }
  };

  const leftSectionVariants = {
    initial: {
      x: fromLogin ? '100%' : '-100%',
      opacity: 0,
    },
    animate: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1],
      }
    },
    exit: {
      x: '-100%',
      opacity: 0,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1],
      }
    }
  };

  const rightSectionVariants = {
    initial: {
      x: fromLogin ? '-100%' : '100%',
      opacity: 0,
    },
    animate: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1],
      }
    },
    exit: {
      x: '100%',
      opacity: 0,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1],
      }
    }
  };

  return (
    <motion.div 
      className="signup-container"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      <div className="signup-wrapper">
        {/* Left Side - Sign Up Form */}
        <motion.div 
          className="signup-form-section"
          variants={leftSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div className="signup-form-card">
            {/* Tab Switcher */}
            <div className="signup-tab-switcher">
              <Link to="/login" state={{ from: 'signup' }} className="signup-tab">Login</Link>
              <button className="signup-tab active">Sign Up</button>
            </div>

            {/* Sign Up Form */}
            <form onSubmit={handleSubmit}>
              {/* Full Name Input */}
              <div className="signup-form-group">
                <label htmlFor="fullName">Full Name</label>
                <div className="signup-input-wrapper">
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    onBlur={() => handleBlur('fullName')}
                    className={`${isNameValid ? 'signup-input-valid' : ''} ${isNameInvalid ? 'signup-input-invalid' : ''}`}
                    required
                  />
                  {isNameValid && (
                    <span className="signup-input-icon signup-input-icon-valid">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  )}
                  {isNameInvalid && (
                    <span className="signup-input-icon signup-input-icon-invalid">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  )}
                </div>
                {isNameInvalid && (
                  <span className="signup-error-message">{getNameError(formData.fullName)}</span>
                )}
              </div>

              {/* Email Input */}
              <div className="signup-form-group">
                <label htmlFor="email">Email Address</label>
                <div className="signup-input-wrapper">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur('email')}
                    className={`${isEmailValid ? 'signup-input-valid' : ''} ${isEmailInvalid ? 'signup-input-invalid' : ''}`}
                    required
                  />
                  {isEmailValid && (
                    <span className="signup-input-icon signup-input-icon-valid">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  )}
                  {isEmailInvalid && (
                    <span className="signup-input-icon signup-input-icon-invalid">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  )}
                </div>
                {isEmailInvalid && (
                  <span className="signup-error-message">Please enter a valid email address</span>
                )}
              </div>

              {/* Password Input */}
              <div className="signup-form-group">
                <label htmlFor="password">Password</label>
                <div className="signup-password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={() => handleBlur('password')}
                    className={`${isPasswordValid ? 'signup-input-valid' : ''} ${isPasswordInvalid ? 'signup-input-invalid' : ''}`}
                    required
                  />
                  <button
                    type="button"
                    className="signup-toggle-password"
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>
                </div>
                
                {/* Password Strength Meter */}
                {formData.password && (
                  <div className="password-strength-container">
                    <div className="password-strength-bar">
                      <div 
                        className="password-strength-fill" 
                        style={{
                          width: `${passwordStrength.score}%`,
                          backgroundColor: passwordStrength.color
                        }}
                      ></div>
                    </div>
                    <div className="password-strength-label" style={{ color: passwordStrength.color }}>
                      {passwordStrength.strength === 'weak' && 'Weak password'}
                      {passwordStrength.strength === 'medium' && 'Medium password'}
                      {passwordStrength.strength === 'strong' && 'Strong password'}
                    </div>
                  </div>
                )}
                
                {/* Password Requirements (show when typing) */}
                {formData.password && (
                  <div className="password-requirements">
                    <div className={`requirement ${passwordReqs.minLength ? 'met' : ''}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>At least 6 characters</span>
                    </div>
                    <div className={`requirement ${passwordReqs.hasNumber ? 'met' : ''}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>Contains a number</span>
                    </div>
                    <div className={`requirement ${passwordReqs.hasUppercase ? 'met' : ''}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>Contains uppercase letter</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password Input */}
              <div className="signup-form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="signup-password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onBlur={() => handleBlur('confirmPassword')}
                    className={`${isConfirmPasswordValid ? 'signup-input-valid' : ''} ${isConfirmPasswordInvalid ? 'signup-input-invalid' : ''}`}
                    required
                  />
                  <button
                    type="button"
                    className="signup-toggle-password"
                    onClick={toggleConfirmPasswordVisibility}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>
                </div>
                {isConfirmPasswordInvalid && (
                  <span className="signup-error-message">Passwords do not match</span>
                )}
              </div>

              {/* Create Account Button */}
              <button type="submit" className="signup-create-btn" disabled={loading}>
                {loading ? (
                  <>
                    <svg className="signup-spinner" viewBox="0 0 24 24">
                      <circle className="signup-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    </svg>
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <svg className="signup-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>

        {/* Right Side - Welcome Section */}
        <motion.div 
          className="signup-welcome-section"
          variants={rightSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {/* Animated Bubbles */}
          <div className="signup-bubbles">
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
            <div className="signup-bubble"></div>
          </div>
          
          <div className="signup-welcome-content">
            <h1 className="signup-welcome-title">Welcome to Your<br />Professional Network</h1>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SignUp;

