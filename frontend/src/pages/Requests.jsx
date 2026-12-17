import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getReceivedRequests, updateRequestStatus } from '../api/requestAPI';
import RatingModal from '../components/RatingModal';
import './Requests.css';

const Requests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null); // Track which request is being processed
  const [ratingModal, setRatingModal] = useState({ show: false, task: null, helper: null });

  // Load received requests on component mount
  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const response = await getReceivedRequests();
      setRequests(response.requests || []);
    } catch (error) {
      console.error('Error loading requests:', error);
      toast.error(error.message || 'Failed to load requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getStatusBadge = (status) => {
    if (status === 'pending') {
      return <span className="status-badge pending">Pending</span>;
    } else if (status === 'accepted') {
      return <span className="status-badge accepted">Accepted</span>;
    } else if (status === 'rejected') {
      return <span className="status-badge rejected">Rejected</span>;
    } else if (status === 'cancelled') {
      return <span className="status-badge rejected">Cancelled</span>;
    }
  };

  // Get user initials from name
  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleAccept = async (request) => {
    if (processingId) {
      return; // Prevent multiple simultaneous actions
    }

    try {
      setProcessingId(request._id);
      
      // Update request status to accepted
      await updateRequestStatus(request._id, 'accepted');
      
      // Update local state
      setRequests(prev => prev.map(req => 
        req._id === request._id ? { ...req, status: 'accepted' } : req
      ));
      
      toast.success(`Accepted ${request.applicant?.name}'s request for "${request.task?.title}"`);
    } catch (error) {
      console.error('Error accepting request:', error);
      toast.error(error.message || 'Failed to accept request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (request) => {
    if (processingId) {
      return; // Prevent multiple simultaneous actions
    }

    try {
      setProcessingId(request._id);
      
      // Update request status to rejected
      await updateRequestStatus(request._id, 'rejected');
      
      // Update local state
      setRequests(prev => prev.map(req => 
        req._id === request._id ? { ...req, status: 'rejected' } : req
      ));
      
      toast.error(`Rejected ${request.applicant?.name}'s request for "${request.task?.title}"`);
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error(error.message || 'Failed to reject request');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="requests-page">
      {/* Loading State */}
      {loading ? (
        <div className="empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Loading requests...</h3>
          <p>Please wait while we fetch requests from the database</p>
        </div>
      ) : requests.length === 0 ? (
        /* Empty State */
        <div className="empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth="2"/>
            </svg>
          </div>
          <h3>No requests yet</h3>
          <p>When people request to help with your tasks, they'll appear here</p>
        </div>
      ) : (
        /* Requests List */
        <div className="requests-list">
          {requests.map((request) => (
            <div key={request._id} className="request-card">
              <div className="request-header">
                <div>
                  <h3>Request for: {request.task?.title || 'Task Deleted'}</h3>
                  <p className="task-desc">{request.task?.description || 'No description available'}</p>
                </div>
                {getStatusBadge(request.status)}
              </div>

              <div className="requester-info">
                <div className="requester-avatar">
                  {getInitials(request.applicant?.name)}
                </div>
                <div className="requester-details">
                  <p className="requester-name">{request.applicant?.name || 'Unknown User'}</p>
                  <p className="requester-email">{request.applicant?.email || 'No email'}</p>
                </div>
              </div>

              <div className="request-details">
                {request.task?.location && (
                  <div className="detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2"/>
                      <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2"/>
                    </svg>
                    <span>{request.task.location}</span>
                  </div>
                )}
                {request.task?.startDate && (
                  <div className="detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2"/>
                    </svg>
                    <span>{formatDate(request.task.startDate)}</span>
                  </div>
                )}
                {request.task?.startTime && (
                  <div className="detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2"/>
                    </svg>
                    <span>
                      {formatTime(request.task.startTime)}
                      {request.task.endTime && ` - ${formatTime(request.task.endTime)}`}
                    </span>
                  </div>
                )}
              </div>

              {/* Optional message from applicant */}
              {request.message && (
                <div className="request-message">
                  <p className="message-label">Message from applicant:</p>
                  <p className="message-content">"{request.message}"</p>
                </div>
              )}

              {request.status === 'pending' && (
                <div className="request-actions">
                  <button 
                    className="accept-btn"
                    onClick={() => handleAccept(request)}
                    disabled={processingId === request._id}
                  >
                    {processingId === request._id ? 'Processing...' : 'Accept'}
                  </button>
                  <button 
                    className="reject-btn"
                    onClick={() => handleReject(request)}
                    disabled={processingId === request._id}
                  >
                    {processingId === request._id ? 'Processing...' : 'Reject'}
                  </button>
                </div>
              )}

              {request.status === 'accepted' && request.task?.status === 'completed' && (
                <div className="request-actions">
                  <button 
                    className="rate-btn"
                    onClick={() => setRatingModal({ show: true, task: request.task, helper: request.applicant })}
                  >
                    Rate Helper
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {ratingModal.show && (
        <RatingModal
          task={ratingModal.task}
          reviewedUser={ratingModal.helper}
          onClose={() => setRatingModal({ show: false, task: null, helper: null })}
          onSuccess={loadRequests}
        />
      )}
    </div>
  );
};

export default Requests;
