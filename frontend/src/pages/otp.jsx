import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './otp.css';

const OTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP: authVerifyOTP, resendOTP: authResendOTP } = useAuth(); // Get functions from context
  const email = location.state?.email || 'user@example.com';
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes = 300 seconds
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    
    // Handle paste
    if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      navigator.clipboard.readText().then((text) => {
        const digits = text.replace(/\D/g, '').slice(0, 6);
        const newOtp = [...otp];
        digits.split('').forEach((digit, i) => {
          if (i < 6) newOtp[i] = digit;
        });
        setOtp(newOtp);
        inputRefs.current[Math.min(digits.length, 5)]?.focus();
      });
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const digits = pastedData.replace(/\D/g, '').slice(0, 6);
    
    const newOtp = [...otp];
    digits.split('').forEach((digit, i) => {
      if (i < 6) newOtp[i] = digit;
    });
    setOtp(newOtp);
    inputRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    
    if (otpCode.length !== 6) {
      toast.error('Please enter all 6 digits');
      return;
    }

    // Set loading state
    setLoading(true);
    
    // Show loading toast
    toast.loading('Verifying OTP...', { id: 'otp' });
    
    try {
      // Call verifyOTP function from AuthContext
      // This will validate the OTP and log the user in
      await authVerifyOTP(email, otpCode);
      
      // Success! User is now verified and logged in
      toast.success('OTP verified successfully!', { id: 'otp' });
      
      // Navigate to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
      
    } catch (error) {
      // Verification failed - show error
      toast.error(error.message || 'Invalid OTP. Please try again.', { id: 'otp' });
      setLoading(false);
    }
  };

  const handleResend = async () => {
    // Set resending state
    setResending(true);
    
    // Show loading toast
    toast.loading('Resending OTP...', { id: 'resend' });
    
    try {
      // Call resendOTP function from AuthContext
      const response = await authResendOTP(email);
      
      // Reset timer and OTP fields
      setTimeLeft(300); // Reset timer to 5 minutes
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      
      // Show success message
      toast.success('OTP resent successfully!', { id: 'resend' });
      
      // Show new OTP in console (for testing)
      console.log('New OTP Code:', response.otpCode);
      
    } catch (error) {
      // Resend failed - show error
      toast.error(error.message || 'Failed to resend OTP', { id: 'resend' });
    } finally {
      // Always reset resending state
      setResending(false);
    }
  };

  const fromSignup = location.state?.from === 'signup';

  const pageVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  };

  const leftSectionVariants = {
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

  const rightSectionVariants = {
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

  return (
    <motion.div 
      className="otp-container"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      <div className="otp-wrapper">
        {/* Left Side - Info Section */}
        <motion.div 
          className="otp-info-section"
          variants={leftSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {/* Animated Bubbles */}
          <div className="otp-bubbles">
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
            <div className="otp-bubble"></div>
          </div>

          <div className="otp-info-content">
            {/* Check Icon */}
            <div className="otp-check-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 6L9 17l-5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>

            <h1 className="otp-info-title">Almost There!</h1>
            
            <div className="otp-security-info">
              <div className="otp-security-heading">
                <svg className="otp-lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/>
                </svg>
                Secure verification process
              </div>

              <ul className="otp-features">
                <li>
                  <span className="otp-emoji">🔒</span>
                  Your data is encrypted
                </li>
                <li>
                  <span className="otp-emoji">⚡</span>
                  Quick verification
                </li>
                <li>
                  <span className="otp-emoji">✓</span>
                  One-time code
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Right Side - OTP Form */}
        <motion.div 
          className="otp-form-section"
          variants={rightSectionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div className="otp-form-card">
            {/* OTP Form */}
            <form onSubmit={handleSubmit}>
              {/* Email Icon and Title */}
              <div className="otp-header">
                <div className="otp-email-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="22,6 12,13 2,6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h2 className="otp-form-title">Verify Your Email</h2>
                <p className="otp-form-subtitle">
                  Enter the 6-digit code sent to your email<br />
                  <span className="otp-email">{email}</span>
                </p>
              </div>

              {/* OTP Input Fields */}
              <div className="otp-label">Verification Code</div>
              <div className="otp-inputs">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="otp-input"
                    autoFocus={index === 0}
                  />
                ))}
              </div>

              {/* Verify Button */}
              <button type="submit" className="otp-verify-btn" disabled={loading}>
                {loading ? (
                  <>
                    <svg className="otp-spinner" viewBox="0 0 24 24">
                      <circle className="otp-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    </svg>
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify Code
                    <svg className="otp-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </>
                )}
              </button>

              {/* Resend Code */}
              <div className="otp-resend">
                <span>Didn't receive the code? </span>
                <button 
                  type="button" 
                  className="otp-resend-btn"
                  onClick={handleResend}
                  disabled={timeLeft > 0 || resending}
                >
                  {resending ? 'Resending...' : 'Resend'}
                </button>
              </div>

              {/* Timer */}
              <div className="otp-timer">
                Code expires in <span className="otp-timer-value">{formatTime(timeLeft)}</span>
              </div>
            </form>

            {/* Back to Signup */}
            <div className="otp-back">
              <Link to="/signup" className="otp-back-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M19 12H5M12 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back to Sign Up
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default OTP;

