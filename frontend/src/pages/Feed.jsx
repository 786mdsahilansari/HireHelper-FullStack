import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getFeed } from '../api/taskAPI';
import { createRequest, getMyRequests } from '../api/requestAPI';
import './Feed.css';

const Feed = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestedTasks, setRequestedTasks] = useState([]); // Track tasks user has already requested
  const [requestingTaskId, setRequestingTaskId] = useState(null); // Track which task is being requested

  // Load tasks and requested tasks from backend API on component mount
  useEffect(() => {
    loadFeed();
    loadRequestedTasks();
  }, []);

  const loadFeed = async () => {
    try {
      setLoading(true);
      const response = await getFeed();
      setTasks(response.tasks || []);
    } catch (error) {
      console.error('Error loading feed:', error);
      toast.error(error.message || 'Failed to load feed');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Load tasks that user has already requested
  const loadRequestedTasks = async () => {
    try {
      const response = await getMyRequests();
      // Extract task IDs from requests
      const taskIds = response.requests.map(req => req.task?._id).filter(Boolean);
      setRequestedTasks(taskIds);
    } catch (error) {
      console.error('Error loading requested tasks:', error);
      // Don't show error toast for this, it's not critical
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    return `${month} ${day}`;
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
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

  // Check if user has already requested a task
  const hasRequested = (taskId) => {
    return requestedTasks.includes(taskId);
  };

  // Handle request to help with a task
  const handleRequest = async (task) => {
    if (hasRequested(task._id)) {
      toast.info('You have already requested this task');
      return;
    }

    if (requestingTaskId) {
      return; // Prevent multiple simultaneous requests
    }

    try {
      setRequestingTaskId(task._id);
      
      // Send request to backend
      await createRequest(task._id, '');
      
      // Add task to requested list
      setRequestedTasks(prev => [...prev, task._id]);
      
      toast.success(`Request sent to ${task.user.name}!`);
    } catch (error) {
      console.error('Error creating request:', error);
      toast.error(error.message || 'Failed to send request');
    } finally {
      setRequestingTaskId(null);
    }
  };

  return (
    <div className="feed-page">
      {/* Loading State */}
      {loading ? (
        <div className="feed-empty">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Loading feed...</h3>
          <p>Please wait while we fetch tasks from the database</p>
        </div>
      ) : tasks.length === 0 ? (
        /* Empty State */
        <div className="feed-empty">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>No tasks available</h3>
          <p>There are currently no tasks from other users in your area</p>
        </div>
      ) : (
        /* Tasks Grid */
        <div className="feed-grid">
          {tasks.map((task) => (
            <div key={task._id} className="feed-card">
              <div className="feed-card-image">
                {task.imageUrl ? (
                  <img src={task.imageUrl} alt={task.title} />
                ) : (
                  <div className="feed-card-image-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
                {task.category && <span className="category-badge">{task.category}</span>}
                <span className="date-badge">{formatDate(task.startDate)}</span>
              </div>

              <div className="feed-card-content">
                <h3>{task.title}</h3>
                <p className="description">{task.description}</p>

                <div className="details">
                  <div className="detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2"/>
                      <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2"/>
                    </svg>
                    <span>{task.location}</span>
                  </div>
                  <div className="detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2"/>
                    </svg>
                    <span>
                      {formatTime(task.startTime)}
                      {task.endTime && ` - ${formatTime(task.endTime)}`}
                    </span>
                  </div>
                </div>

                <div className="footer">
                  <div className="user">
                    <div className="avatar">{getInitials(task.user?.name)}</div>
                    <span>{task.user?.name || 'Unknown User'}</span>
                  </div>
                  {hasRequested(task._id) ? (
                    <button className="btn-requested" disabled>
                      ✓ Request Sent
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleRequest(task)}
                      disabled={requestingTaskId === task._id}
                      className={requestingTaskId === task._id ? 'btn-requesting' : ''}
                    >
                      {requestingTaskId === task._id ? 'Sending...' : 'Request to Help'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;
