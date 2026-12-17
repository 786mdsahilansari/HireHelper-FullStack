import { useState, useEffect, useMemo, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getFeed, getNearbyTasks } from '../api/taskAPI';
import { createRequest, getMyRequests } from '../api/requestAPI';
import { useSearch } from '../context/SearchContext';
import { TaskSkeleton } from '../components/SkeletonLoader';
import TaskMap from '../components/TaskMap';
import './Feed.css';

// Memoized Task Card for performance
const TaskCard = memo(({ task, requested, requesting, onHover, onAction }) => {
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

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'accepted': return '#3b82f6';
      case 'completed': return '#8b5cf6';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="feed-card">
      <div className="feed-card-image">
        {task.imageUrl ? (
          <img src={task.imageUrl} alt={task.title} loading="lazy" />
        ) : (
          <div className="feed-card-image-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        <div className="card-badges-top">
          {task.category && <span className="category-badge">{task.category}</span>}
          <span className="status-badge" style={{ backgroundColor: getStatusColor(task.status) }}>
            {task.status}
          </span>
        </div>
        <span className="date-badge">{formatDate(task.startDate)}</span>
      </div>

      <div className="feed-card-content">
        <h3>{task.title}</h3>
        <p className="description">{task.description}</p>

        <div className="details">
          <div className="detail">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2" />
              <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" />
            </svg>
            <span>{task.location}</span>
          </div>
          <div className="detail">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" />
            </svg>
            <span>{formatTime(task.startTime)}</span>
          </div>
        </div>

        <div className="footer">
          <div className="user">
            <div className="avatar">{getInitials(task.user?.name)}</div>
            <span>{task.user?.name || 'Unknown'}</span>
          </div>
          {requested ? (
            <button className="btn-requested" disabled>✓ Requested</button>
          ) : (
            <button
              onClick={() => onAction(task)}
              disabled={requesting === task._id}
              className={requesting === task._id ? 'btn-requesting' : ''}
            >
              {requesting === task._id ? 'Sending...' : 'Request to Help'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

const Feed = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { debouncedQuery } = useSearch();
  const [requestedTasks, setRequestedTasks] = useState([]);
  const [requestingTaskId, setRequestingTaskId] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'
  const [useNearby, setUseNearby] = useState(false);
  const [userCoords, setUserCoords] = useState(null);

  useEffect(() => {
    loadRequestedTasks();
    if (useNearby) {
      loadNearbyFeed();
    } else {
      loadFeed();
    }
  }, [useNearby]);

  const filteredTasks = useMemo(() => {
    if (!debouncedQuery.trim()) return tasks;
    const q = debouncedQuery.toLowerCase();
    return tasks.filter(t =>
      t.title?.toLowerCase().includes(q) ||
      t.category?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q)
    );
  }, [debouncedQuery, tasks]);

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

  const loadNearbyFeed = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setUseNearby(false);
      return;
    }

    try {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude];
          setUserCoords(coords);
          const response = await getNearbyTasks(coords[0], coords[1]);
          setTasks(response.tasks || []);
          setLoading(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Failed to get your location. Showing all tasks.');
          setUseNearby(false);
          loadFeed();
        }
      );
    } catch (error) {
      console.error('Error loading nearby feed:', error);
      setLoading(false);
    }
  };

  const loadRequestedTasks = async () => {
    try {
      const response = await getMyRequests();
      // Extract task IDs from user's requests
      const ids = (response.requests || []).map(req =>
        typeof req.taskId === 'object' ? req.taskId._id : req.taskId
      );
      setRequestedTasks(ids);
    } catch (error) {
      console.error('Error loading requested tasks:', error);
      setRequestedTasks([]);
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

      toast.success(`Request sent to ${task.user?.name || 'Unknown User'}!`);
    } catch (error) {
      console.error('Error creating request:', error);
      toast.error(error.message || 'Failed to send request');
    } finally {
      setRequestingTaskId(null);
    }
  };

  return (
    <div className="feed-page">
      <div className="feed-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div className="feed-toggles" style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className={`toggle-btn ${!useNearby ? 'active' : ''}`}
            onClick={() => setUseNearby(false)}
            style={{ padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid #e5e7eb', background: !useNearby ? '#4f46e5' : 'white', color: !useNearby ? 'white' : '#374151', cursor: 'pointer' }}
          >
            All Tasks
          </button>
          <button
            className={`toggle-btn ${useNearby ? 'active' : ''}`}
            onClick={() => setUseNearby(true)}
            style={{ padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid #e5e7eb', background: useNearby ? '#4f46e5' : 'white', color: useNearby ? 'white' : '#374151', cursor: 'pointer' }}
          >
            Nearby
          </button>
        </div>

        <div className="view-toggles" style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{ pading: '0.5rem', borderRadius: '8px', border: '1px solid #e5e7eb', background: viewMode === 'grid' ? '#f3f4f6' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            Grid
          </button>
          <button
            onClick={() => setViewMode('map')}
            style={{ pading: '0.5rem', borderRadius: '8px', border: '1px solid #e5e7eb', background: viewMode === 'map' ? '#f3f4f6' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            Map
          </button>
        </div>
      </div>

      {loading ? (
        <div className="feed-grid">
          {[...Array(6)].map((_, i) => <TaskSkeleton key={i} />)}
        </div>
      ) : viewMode === 'map' ? (
        <TaskMap
          tasks={filteredTasks}
          center={userCoords || (filteredTasks.length > 0 && filteredTasks[0].locationCoordinates ? [filteredTasks[0].locationCoordinates.coordinates[1], filteredTasks[0].locationCoordinates.coordinates[0]] : [20.5937, 78.9629])}
          onAction={handleRequest}
        />
      ) : filteredTasks.length === 0 ? (
        <div className="feed-empty">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h3>{debouncedQuery ? 'No tasks found' : 'No tasks available'}</h3>
          <p>{debouncedQuery ? 'Try adjusting your search terms' : 'There are currently no tasks available'}</p>
        </div>
      ) : (
        <div className="feed-grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              requested={hasRequested(task._id)}
              requesting={requestingTaskId}
              onAction={handleRequest}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;
