import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, requestChangePasswordOTP, changePassword } from '../api/authAPI';
import { getUserRatings } from '../api/ratingAPI';
import toast from 'react-hot-toast';
import './Settings.css';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [profilePic, setProfilePic] = useState(null);
  const [ratings, setRatings] = useState({ averageRating: 0, totalRatings: 0, ratings: [] });
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [ratingsLoading, setRatingsLoading] = useState(false);
  const lastLoadedUserRef = useRef(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordStep, setPasswordStep] = useState(1);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      // Initialize form with user data
      const nameParts = user.name?.split(' ') || ['', ''];
      setFormData({
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || ''
      });

      setProfilePic(user.profilePicture || null);

      // Load ratings once
      loadRatings();
    }
  }, [user?._id]); // Only re-run if user ID changes

  const loadRatings = async () => {
    if (!user?._id) return;
    setRatingsLoading(true);
    try {
      const data = await getUserRatings(user._id);
      setRatings(data || { averageRating: 0, totalRatings: 0, ratings: [] });
    } catch (error) {
      console.error('Error loading ratings:', error);
      // Don't toast error here to avoid noise, just log
    } finally {
      setRatingsLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfilePic(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);
      if (!formData.firstName.trim()) {
        toast.error('First name is required');
        return;
      }

      const profileData = {
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
        location: formData.location.trim(),
        profilePicture: profilePic
      };

      const response = await updateProfile(profileData);
      if (response.success || response.user) {
        updateUser(response.user || response);
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async () => {
    try {
      if (!passwordData.currentPassword) {
        return toast.error('Current password required');
      }
      setPasswordLoading(true);
      const res = await requestChangePasswordOTP(passwordData.currentPassword);
      if (res.success) {
        toast.success('OTP sent to email');
        setPasswordStep(2);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      if (!passwordData.otp || !passwordData.newPassword) {
        return toast.error('Required fields missing');
      }
      setPasswordLoading(true);
      const res = await changePassword(
        passwordData.otp,
        passwordData.newPassword,
        passwordData.confirmPassword
      );
      if (res.success) {
        toast.success('Password changed!');
        setShowPasswordModal(false);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const profileCompletion = user?.profileCompletion || 0;

  return (
    <div className="settings-container">
      <div className="settings-content">
        <div className="settings-section profile-completion">
          <h3>Profile Completion: {profileCompletion}%</h3>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${profileCompletion}%` }}></div>
          </div>
        </div>

        {ratingsLoading ? <p>Loading ratings...</p> : (
          ratings.totalRatings > 0 && (
            <div className="settings-section">
              <h2>My Ratings ({ratings?.averageRating?.toFixed(1) || '0.0'})</h2>
              <p>Based on {ratings?.totalRatings || 0} reviews</p>
            </div>
          )
        )}

        <div className="settings-section">
          <h2>Profile Details</h2>
          <div className="profile-pic-uploader">
            <div className="avatar-preview">
              {profilePic
                ? <img src={profilePic} alt="Avatar" className="avatar-img" />
                : <div className="no-pic">👤</div>}
            </div>
            <label className="avatar-upload-label">
              Choose File
              <input type="file" onChange={handleImageChange} accept="image/*" hidden />
            </label>
          </div>

          <div className="form-group">
            <label>First Name</label>
            <input type="text" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input type="text" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea
              value={formData.bio}
              onChange={e => setFormData({ ...formData, bio: e.target.value })}
              maxLength={1000}
            />
            <small style={{ color: formData.bio.length > 950 ? '#e74c3c' : '#888' }}>
              {formData.bio.length}/1000
            </small>
          </div>

          <button className="btn-save" onClick={handleSaveChanges} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="settings-section security">
          <h2>Security</h2>
          <div className="security-item">
            <div>
              <h3>🔒 Password</h3>
              <p className="last-updated">Keep your account secure with a strong password</p>
            </div>
            <button className="btn-change-password" onClick={() => { setShowPasswordModal(true); setPasswordStep(1); setPasswordData({ currentPassword: '', otp: '', newPassword: '', confirmPassword: '' }); }}>
              Change Password
            </button>
          </div>
        </div>
      </div>

      {showPasswordModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowPasswordModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>🔐 Change Password</h2>
              <button className="modal-close" onClick={() => setShowPasswordModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {passwordStep === 1 ? (
                <div className="password-step">
                  <p className="step-description">Enter your current password to receive a verification OTP on your registered email.</p>
                  <div className="form-group">
                    <label>Current Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type="password"
                        placeholder="Enter current password"
                        value={passwordData.currentPassword}
                        onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button className="btn-secondary" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                    <button className="btn-primary" onClick={handleRequestOTP} disabled={passwordLoading}>
                      {passwordLoading ? 'Sending...' : 'Send OTP'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="password-step">
                  <p className="step-description">Enter the OTP sent to <strong>{formData.email}</strong> and set your new password.</p>
                  <div className="form-group">
                    <label>Verification OTP</label>
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      className="otp-input"
                      maxLength={6}
                      value={passwordData.otp}
                      onChange={e => setPasswordData({ ...passwordData, otp: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>New Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type="password"
                        placeholder="Min. 6 characters"
                        value={passwordData.newPassword}
                        onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type="password"
                        placeholder="Repeat new password"
                        value={passwordData.confirmPassword}
                        onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button className="btn-secondary" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                    <button className="btn-primary" onClick={handleChangePassword} disabled={passwordLoading}>
                      {passwordLoading ? 'Changing...' : 'Change Password'}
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
