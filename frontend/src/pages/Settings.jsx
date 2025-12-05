import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, requestChangePasswordOTP, changePassword } from '../api/authAPI';
import toast from 'react-hot-toast';
import './Settings.css';

const Settings = () => {
  const { user, token, updateUser } = useAuth();
  const [profilePic, setProfilePic] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const lastLoadedUserRef = useRef(null);
  
  // Change Password Modal States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordStep, setPasswordStep] = useState(1); // 1: Enter current password, 2: Enter OTP & new password
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Load user data and profile picture on mount or when user changes
  useEffect(() => {
    if (user) {
      // Only update if this is a different user or initial load
      const userKey = `${user.name}-${user.email}-${user.phone}`;
      
      if (lastLoadedUserRef.current !== userKey) {
        lastLoadedUserRef.current = userKey;
        
        // Split full name into first and last name
        const nameParts = user.name?.split(' ') || ['', ''];
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        setFormData({
          firstName,
          lastName,
          email: user.email || '',
          phone: user.phone || ''
        });

        // Load profile picture from user data or localStorage
        if (user.profilePicture) {
          setProfilePic(user.profilePicture);
          localStorage.setItem('hirehelper_profilePic', user.profilePicture);
        } else {
          const savedProfilePic = localStorage.getItem('hirehelper_profilePic');
          if (savedProfilePic) {
            setProfilePic(savedProfilePic);
          }
        }
      }
    }
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setProfilePic(null);
    localStorage.removeItem('hirehelper_profilePic');
    // Trigger event to update other components
    window.dispatchEvent(new Event('profileUpdated'));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);

      // Validate required fields
      if (!formData.firstName.trim()) {
        toast.error('First name is required');
        return;
      }

      if (!formData.email.trim()) {
        toast.error('Email is required');
        return;
      }

      // Combine first and last name
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();

      // Prepare data to send to backend
      const profileData = {
        name: fullName,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        profilePicture: profilePic
      };

      // Call backend API
      const response = await updateProfile(token, profileData);

      if (response.success) {
        // Update localStorage with new profile picture
        if (profilePic) {
          localStorage.setItem('hirehelper_profilePic', profilePic);
        } else {
          localStorage.removeItem('hirehelper_profilePic');
        }

        // Update the user reference key before updating context
        // This prevents useEffect from overwriting the form when updateUser triggers
        const userKey = `${response.user.name}-${response.user.email}-${response.user.phone}`;
        lastLoadedUserRef.current = userKey;

        // Update form data with saved values to keep them in the input fields
        const nameParts = response.user.name?.split(' ') || ['', ''];
        const savedFirstName = nameParts[0] || '';
        const savedLastName = nameParts.slice(1).join(' ') || '';
        
        setFormData({
          firstName: savedFirstName,
          lastName: savedLastName,
          email: response.user.email || '',
          phone: response.user.phone || ''
        });

        // Update user data in context and localStorage
        updateUser(response.user);

        // Trigger event to update other components (like sidebar)
        window.dispatchEvent(new Event('profileUpdated'));

        // Show success message
        toast.success('Profile updated successfully!');
      }

    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // Password Modal Handlers
  const handleOpenPasswordModal = () => {
    setShowPasswordModal(true);
    setPasswordStep(1);
    setPasswordData({
      currentPassword: '',
      otp: '',
      newPassword: '',
      confirmPassword: ''
    });
    setShowPasswords({
      current: false,
      new: false,
      confirm: false
    });
  };

  const handleClosePasswordModal = () => {
    setShowPasswordModal(false);
    setPasswordStep(1);
    setPasswordData({
      currentPassword: '',
      otp: '',
      newPassword: '',
      confirmPassword: ''
    });
    setShowPasswords({
      current: false,
      new: false,
      confirm: false
    });
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleRequestOTP = async () => {
    try {
      if (!passwordData.currentPassword) {
        toast.error('Please enter your current password');
        return;
      }

      setPasswordLoading(true);
      
      const response = await requestChangePasswordOTP(token, passwordData.currentPassword);
      
      if (response.success) {
        toast.success('OTP sent to your email!');
        setPasswordStep(2);
      }
    } catch (error) {
      console.error('Error requesting OTP:', error);
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      // Validation
      if (!passwordData.otp) {
        toast.error('Please enter the OTP');
        return;
      }

      if (!passwordData.newPassword) {
        toast.error('Please enter a new password');
        return;
      }

      if (passwordData.newPassword.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }

      setPasswordLoading(true);

      const response = await changePassword(
        token,
        passwordData.otp,
        passwordData.newPassword,
        passwordData.confirmPassword
      );

      if (response.success) {
        toast.success('Password changed successfully!');
        handleClosePasswordModal();
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-content">
        {/* Profile Picture Section */}
        <div className="settings-section">
          <h2>Profile Picture</h2>
          <div className="profile-pic-section">
            <div className="profile-pic">
              {profilePic ? (
                <img src={profilePic} alt="Profile" />
              ) : (
                <div className="default-avatar">
                  <span>👤</span>
                </div>
              )}
            </div>
            <div className="profile-actions">
              <label htmlFor="photo-upload" className="btn-change-photo">
                Change Photo
              </label>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <button className="btn-remove" onClick={handleRemovePhoto}>
                Remove
              </button>
              {/* <p className="file-info">JPG, PNG up to 5MB</p> */}
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="settings-section">
          <h2>Personal Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="John"
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Smith"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="john.smith@example.com"
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+1 (555) 123-4567"
            />
          </div>
          <button 
            className="btn-save" 
            onClick={handleSaveChanges}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Account Security Section */}
        <div className="settings-section">
          <h2>Account Security</h2>
          <div className="security-item">
            <div>
              <h3>Password</h3>
              <p className="last-updated">Click to change your password</p>
            </div>
            <button 
              className="btn-change-password"
              onClick={handleOpenPasswordModal}
            >
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={handleClosePasswordModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Change Password</h2>
              <button className="modal-close" onClick={handleClosePasswordModal}>
                ×
              </button>
            </div>
            
            <div className="modal-body">
              {passwordStep === 1 ? (
                // Step 1: Enter current password
                <div className="password-step">
                  <p className="step-description">
                    Enter your current password to verify your identity. We'll send an OTP to your email for verification.
                  </p>
                  
                  <div className="form-group">
                    <label>Current Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPasswords.current ? 'text' : 'password'}
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordInputChange}
                        placeholder="Enter your current password"
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => togglePasswordVisibility('current')}
                        aria-label={showPasswords.current ? 'Hide password' : 'Show password'}
                      >
                        {showPasswords.current ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                            <line x1="1" y1="1" x2="23" y2="23"/>
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button
                      className="btn-secondary"
                      onClick={handleClosePasswordModal}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn-primary"
                      onClick={handleRequestOTP}
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                  </div>
                </div>
              ) : (
                // Step 2: Enter OTP and new password
                <div className="password-step">
                  <p className="step-description">
                    We've sent a verification code to <strong>{user?.email}</strong>. Enter the OTP and your new password below.
                  </p>

                  <div className="form-group">
                    <label>Verification OTP</label>
                    <input
                      type="text"
                      name="otp"
                      value={passwordData.otp}
                      onChange={handlePasswordInputChange}
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      className="otp-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPasswords.new ? 'text' : 'password'}
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordInputChange}
                        placeholder="Enter new password (min 6 characters)"
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => togglePasswordVisibility('new')}
                        aria-label={showPasswords.new ? 'Hide password' : 'Show password'}
                      >
                        {showPasswords.new ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                            <line x1="1" y1="1" x2="23" y2="23"/>
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPasswords.confirm ? 'text' : 'password'}
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordInputChange}
                        placeholder="Confirm your new password"
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => togglePasswordVisibility('confirm')}
                        aria-label={showPasswords.confirm ? 'Hide password' : 'Show password'}
                      >
                        {showPasswords.confirm ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                            <line x1="1" y1="1" x2="23" y2="23"/>
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => setPasswordStep(1)}
                    >
                      Back
                    </button>
                    <button
                      className="btn-primary"
                      onClick={handleChangePassword}
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? 'Changing Password...' : 'Change Password'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
