import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMyRequests, cancelRequest } from '../api/requestAPI';
import RatingModal from '../components/RatingModal';
import './MyRequests.css';

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [ratingModal, setRatingModal] = useState({ show: false, task: null, taskOwner: null });

  // Load user's requests on component mount
  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const response = await getMyRequests();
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
    }
  };

  const handleCancelRequest = async (request) => {
    if (cancellingId) {
      return; // Prevent multiple cancellations
    }

    try {
      setCancellingId(request._id);
      
      await cancelRequest(request._id);
      
      // Remove request from list
      setRequests(prev => prev.filter(req => req._id !== request._id));
      
      toast.success(`Request for "${request.task?.title}" cancelled`);
    } catch (error) {
      console.error('Error cancelling request:', error);
      toast.error(error.message || 'Failed to cancel request');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="my-requests-page">
      {/* Loading State */}
      {loading ? (
        <div className="empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Loading your requests...</h3>
          <p>Please wait while we fetch your requests from the database</p>
        </div>
      ) : requests.length === 0 ? (
        /* Empty State */
        <div className="empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2"/>
            </svg>
          </div>
          <h3>No requests yet</h3>
          <p>Browse the feed and request to help with tasks</p>
        </div>
      ) : (
        /* Requests List */
        <div className="requests-list">
          {requests.map((request) => (
            <div key={request._id} className="request-card">
              <div className="request-header">
                <div>
                  <h3>{request.task?.title || 'Task Deleted'}</h3>
                  <p className="task-owner">Posted by {request.taskOwner?.name || 'Unknown'}</p>
                </div>
                {getStatusBadge(request.status)}
              </div>

              <p className="description">{request.task?.description || 'No description available'}</p>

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

              {request.status === 'pending' && (  
                <div className="request-actions">
                  <button 
                    className="cancel-btn"
                    onClick={() => handleCancelRequest(request)}
                    disabled={cancellingId === request._id}
                  >
                    {cancellingId === request._id ? 'Cancelling...' : 'Cancel Request'}
                  </button>
                </div>
              )}

              {request.status === 'accepted' && request.task?.status === 'completed' && (
                <div className="request-actions">
                  <button 
                    className="rate-btn"
                    onClick={() => setRatingModal({ show: true, task: request.task, taskOwner: request.taskOwner })}
                  >
                    Rate Task Owner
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
          reviewedUser={ratingModal.taskOwner}
          onClose={() => setRatingModal({ show: false, task: null, taskOwner: null })}
          onSuccess={loadRequests}
        />
      )}
    </div>
  );
};

export default MyRequests;
