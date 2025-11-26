import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { validateEmail, getPasswordError } from '../utils/validation';
import './login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth(); // Get login function from context
  
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Mark all fields as touched (to show validation errors)
    setEmailTouched(true);
    setPasswordTouched(true);
    
    // Validate email format
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    
    // Validate password
    const passwordError = getPasswordError(password);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }
    
    // Set loading state to true
    setLoading(true);
    
    // Show loading toast
    toast.loading('Logging in...', { id: 'login' });
    
    try {
      // Call the login function from AuthContext
      // This will validate credentials and store user data
      await authLogin(email, password);
      
      // Success! User is now logged in
      toast.success('Login successful! Redirecting...', { id: 'login' });
      
      // Navigate to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
      
    } catch (error) {
      // Login failed - show error message
      toast.error(error.message || 'Login failed. Please try again.', { id: 'login' });
      setLoading(false);
    }
  };
  
  // Check if email is valid for styling
  const isEmailValid = email && validateEmail(email);
  const isEmailInvalid = emailTouched && email && !validateEmail(email);
  
  // Check if password is valid for styling
  const isPasswordValid = password && password.length >= 6;
  const isPasswordInvalid = passwordTouched && password && password.length < 6;

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const location = useLocation();
  const fromSignup = location.state?.from === 'signup';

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
      x: fromSignup ? '100%' : '-100%',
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

  const rightSectionVariants = {
    initial: {
      x: fromSignup ? '-100%' : '100%',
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

  return (
    <motion.div 
      className="login-container"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      <div className="login-wrapper">
        {/* Left Side - Welcome Section */}
        <motion.div 
          className="welcome-section"
          variants={leftSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {/* Animated Bubbles */}
          <div className="bubbles">
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
          </div>
          
        <div className="welcome-content">
          <h1 className="welcome-title">Welcome Back to<br />Hire Helper</h1>
          <p className="welcome-subtitle">
            <svg className="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/>
            </svg>
            Unlock new job opportunities
          </p>
        </div>
      </motion.div>

      {/* Right Side - Login Form */}
      <motion.div 
        className="form-section"
        variants={rightSectionVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="form-card">
          {/* Tab Switcher */}
          <div className="tab-switcher">
            <button className="tab active">Login</button>
            <Link to="/signup" state={{ from: 'login' }} className="tab">Sign Up</Link>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            {/* Email Input */}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setEmailTouched(true)}
                  className={`${isEmailValid ? 'input-valid' : ''} ${isEmailInvalid ? 'input-invalid' : ''}`}
                  required
                />
                {isEmailValid && (
                  <span className="input-icon input-icon-valid">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M5 13l4 4L19 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                )}
                {isEmailInvalid && (
                  <span className="input-icon input-icon-invalid">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                )}
              </div>
              {isEmailInvalid && (
                <span className="error-message">Please enter a valid email address</span>
              )}
            </div>

            {/* Password Input */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setPasswordTouched(true)}
                  className={`${isPasswordValid ? 'input-valid' : ''} ${isPasswordInvalid ? 'input-invalid' : ''}`}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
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
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="form-options">
              
              
              <Link to="/forgot-password" className="forgot-password">Forgot password?</Link>
            </div>

            {/* Sign In Button */}
            <button type="submit" className="sign-in-btn" disabled={loading}>
              {loading ? (
                <>
                  <svg className="spinner" viewBox="0 0 24 24">
                    <circle className="spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  </svg>
                  Logging in...
                </>
              ) : (
                <>
                  Sign In
                  <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
    </motion.div>
  );
};

export default Login;

