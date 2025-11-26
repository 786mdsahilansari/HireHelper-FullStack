import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMyTasks, deleteTask } from '../api/taskAPI';
import './MyTasks.css';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load tasks from backend API on component mount
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await getMyTasks();
      setTasks(response.tasks || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error(error.message || 'Failed to load tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  // Format time for display
  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Get time range string
  const getTimeRange = (task) => {
    const startTime = formatTime(task.startTime);
    if (task.endTime) {
      const endTime = formatTime(task.endTime);
      return `${startTime} - ${endTime}`;
    }
    return startTime;
  };

  // Get date range string
  const getDateRange = (task) => {
    const startDate = formatDate(task.startDate);
    if (task.endDate && task.endDate !== task.startDate) {
      const endDate = formatDate(task.endDate);
      return `${startDate} to ${endDate}`;
    }
    return startDate;
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      // Reload tasks after deletion
      await loadTasks();
      toast.success('Task deleted successfully!');
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error(error.message || 'Failed to delete task');
    }
  };

  return (
    <div className="my-tasks-page">
      {/* Loading State */}
      {loading ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Loading your tasks...</h3>
          <p>Please wait while we fetch your tasks from the database</p>
        </div>
      ) : /* Empty State */ tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>No tasks yet</h3>
          <p>Create your first task and find helpers in your community</p>
          <Link to="/dashboard/add-task" className="add-task-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Create Your First Task
          </Link>
        </div>
      ) : (
        /* Tasks Grid */
        <div className="tasks-grid">
          {tasks.map((task) => (
            <div key={task._id} className="my-task-card">
              {/* Task Image */}
              <div className="my-task-image">
                {task.imageUrl ? (
                  <img src={task.imageUrl} alt={task.title} />
                ) : (
                  <div className="my-task-image-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}

                {/* Badges */}
                <div className="task-badges">
                  {task.category && (
                    <span className="task-category-badge">
                      {task.category}
                    </span>
                  )}
                </div>
              </div>

              {/* Task Content */}
              <div className="my-task-content">
                <h3 className="my-task-title">{task.title}</h3>
                <p className="my-task-description">{task.description}</p>

                {/* Task Details */}
                <div className="my-task-details">
                  {/* Location */}
                  <div className="task-detail-item">
                    <svg className="task-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="task-detail-text">{task.location}</span>
                  </div>

                  {/* Date */}
                  <div className="task-detail-item">
                    <svg className="task-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="task-detail-text">{getDateRange(task)}</span>
                  </div>

                  {/* Time */}
                  <div className="task-detail-item">
                    <svg className="task-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="task-detail-text">{getTimeRange(task)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="my-task-actions">
                 
                  <button 
                    className="task-action-btn delete-btn"
                    onClick={() => handleDeleteTask(task._id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTasks;


