import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line
import toast from 'react-hot-toast';
import { validateEmail } from '../utils/validation';
import { forgotPassword, resetPassword } from '../api/authAPI';
import './ForgetPassword.css';

const ForgetPassword = () => {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [emailTouched, setEmailTouched] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    setEmailTouched(true);
    
    // Validate email format
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    toast.loading('Sending OTP to your email...', { id: 'send-otp' });
    
    try {
      // Call forgot password API to send OTP
      const response = await forgotPassword(email);
      
      if (response.success) {
        toast.success('OTP sent to your email! Check your inbox.', { id: 'send-otp' });
        setStep(2);
      } else {
        toast.error(response.message || 'Failed to send OTP', { id: 'send-otp' });
      }
      setLoading(false);
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP. Please try again.', { id: 'send-otp' });
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    
    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    toast.loading('Verifying OTP and resetting password...', { id: 'verify-otp' });
    
    try {
      // Call reset password API with email, OTP, and new password
      const response = await resetPassword(email, otp, newPassword);
      
      if (response.success) {
        toast.success('Password reset successful! Redirecting to login...', { id: 'verify-otp' });
        
        // Redirect to login page after successful password reset
        setTimeout(() => {
          navigate('/login', { state: { from: 'forgot-password' } });
        }, 1500);
      } else {
        toast.error(response.message || 'Password reset failed', { id: 'verify-otp' });
        setLoading(false);
      }
    } catch (error) {
      toast.error(error.message || 'Invalid OTP or password reset failed', { id: 'verify-otp' });
      setLoading(false);
    }
  };

  const isEmailValid = email && validateEmail(email);
  const isEmailInvalid = emailTouched && email && !validateEmail(email);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const pageVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  };

  const leftSectionVariants = {
    initial: { x: '-100%', opacity: 0 },
    animate: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
    },
    exit: {
      x: '100%',
      opacity: 0,
      transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
    }
  };

  const rightSectionVariants = {
    initial: { x: '100%', opacity: 0 },
    animate: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
    },
    exit: {
      x: '-100%',
      opacity: 0,
      transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
    }
  };

  return (
    <motion.div 
      className="forgot-password-container"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      <div className="forgot-password-wrapper">
        {/* Left Side - Welcome Section */}
        <motion.div 
          className="forgot-welcome-section"
          variants={leftSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {/* Animated Bubbles */}
          <div className="forgot-bubbles">
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
            <div className="forgot-bubble"></div>
          </div>
          
          <div className="forgot-welcome-content">
            <h1 className="forgot-welcome-title">Reset Your<br />Password</h1>
            <p className="forgot-welcome-subtitle">
              <svg className="forgot-key-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Secure password recovery
            </p>
          </div>
        </motion.div>

        {/* Right Side - Form Section */}
        <motion.div 
          className="forgot-form-section"
          variants={rightSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div className="forgot-form-card">
            {/* Back to Login Link */}
            <Link to="/login" className="forgot-back-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to Login
            </Link>

            <div className="forgot-header">
              <h2>Forgot Password?</h2>
              <p>
                {step === 1 
                  ? "Enter your email address and we'll send you an OTP to reset your password."
                  : "Enter the OTP sent to your email and create a new password."
                }
              </p>
            </div>

            {/* Step 1: Email Input */}
            {step === 1 && (
              <form onSubmit={handleSendOTP}>
                <div className="forgot-form-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="forgot-input-wrapper">
                    <input
                      type="email"
                      id="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => setEmailTouched(true)}
                      className={`${isEmailValid ? 'forgot-input-valid' : ''} ${isEmailInvalid ? 'forgot-input-invalid' : ''}`}
                      required
                    />
                    {isEmailValid && (
                      <span className="forgot-input-icon forgot-input-icon-valid">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M5 13l4 4L19 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                    {isEmailInvalid && (
                      <span className="forgot-input-icon forgot-input-icon-invalid">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                  </div>
                  {isEmailInvalid && (
                    <span className="forgot-error-message">Please enter a valid email address</span>
                  )}
                </div>

                <button type="submit" className="forgot-submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <svg className="forgot-spinner" viewBox="0 0 24 24">
                        <circle className="forgot-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      </svg>
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <svg className="forgot-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Step 2: OTP & New Password */}
            {step === 2 && (
              <form onSubmit={handleVerifyOTP}>
                <div className="forgot-form-group">
                  <label htmlFor="otp">Enter OTP</label>
                  <input
                    type="text"
                    id="otp"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength="6"
                    required
                  />
                  <span className="forgot-helper-text">Check your email for the OTP code</span>
                </div>

                <div className="forgot-form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <div className="forgot-password-input-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="newPassword"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="forgot-toggle-password"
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
                  <span className="forgot-helper-text">Must be at least 6 characters</span>
                </div>

                <button type="submit" className="forgot-submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <svg className="forgot-spinner" viewBox="0 0 24 24">
                        <circle className="forgot-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      </svg>
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <svg className="forgot-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </>
                  )}
                </button>

                <button 
                  type="button" 
                  className="forgot-resend-btn"
                  onClick={async () => {
                    toast.loading('Resending OTP...', { id: 'resend-otp' });
                    try {
                      const response = await forgotPassword(email);
                      if (response.success) {
                        toast.success('New OTP sent to your email!', { id: 'resend-otp' });
                        setOtp(''); // Clear the OTP field
                      } else {
                        toast.error(response.message || 'Failed to resend OTP', { id: 'resend-otp' });
                      }
                    } catch (error) {
                      toast.error(error.message || 'Failed to resend OTP', { id: 'resend-otp' });
                    }
                  }}
                >
                  Didn't receive OTP? Resend
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ForgetPassword;

