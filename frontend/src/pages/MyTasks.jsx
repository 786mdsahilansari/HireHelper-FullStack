import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMyTasks, deleteTask, completeTask } from '../api/taskAPI';
import { TaskSkeleton } from '../components/SkeletonLoader';
import RatingModal from '../components/RatingModal';
import './MyTasks.css';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [selectedRatingTask, setSelectedRatingTask] = useState(null);

  const loadTasks = useCallback(async (pageToLoad = pagination.page) => {
    try {
      setLoading(true);
      const data = await getMyTasks(pageToLoad);

      const taskList = data?.tasks || data?.data || [];
      setTasks(Array.isArray(taskList) ? taskList : []);

      if (data?.pagination) {
        setPagination({
          page: data.pagination.page || pageToLoad,
          totalPages: data.pagination.pages || 1
        });
      }
    } catch (error) {
      console.error('Error loading my tasks:', error);
      toast.error(error.message || 'Failed to load tasks');
      setTasks([]);
    } finally {
      // Small delay to ensure smooth transition from skeleton
      setTimeout(() => setLoading(false), 300);
    }
  }, [pagination.page]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteTask(taskId);
      toast.success('Task deleted');
      loadTasks();
    } catch (error) {
      toast.error(error.message || 'Failed to delete task');
    }
  };

  const handleCompleteTask = async (taskId) => {
    try {
      await completeTask(taskId);
      toast.success('Task marked as completed');
      loadTasks();
    } catch (error) {
      toast.error(error.message || 'Failed to complete task');
    }
  };

  const handlePayment = () => {
    const url = import.meta.env.VITE_RAZORPAY_ME_URL || 'https://razorpay.me/@mdsahilansari4211';
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success('Redirecting to Razorpay payment page...');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'accepted': return '#f59e0b';
      case 'completed': return '#4f46e5';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="my-tasks-page">
      {loading ? (
        <div className="tasks-grid">
          {[...Array(6)].map((_, i) => <TaskSkeleton key={i} />)}
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks found</h3>
          <p>You haven't posted any tasks yet.</p>
          <Link to="/dashboard/add-task" className="add-task-btn">Post a Task</Link>
        </div>
      ) : (
        <>
          <div className="tasks-grid">
            {tasks.map((task) => (
              <div key={task?._id} className="my-task-card">
                <div className="my-task-header">
                  <span className="status-badge" style={{ background: getStatusColor(task?.status) }}>
                    {task?.status || 'Active'}
                  </span>
                </div>
                <div className="my-task-content">
                  <h3>{task?.title || 'Untitled Task'}</h3>
                  <p className="description">{task?.description || 'No description provided'}</p>
                  <div className="details">
                    <span>📍 {task?.location || 'Not set'}</span>
                    <span>📅 {task?.startDate ? new Date(task.startDate).toLocaleDateString() : 'TBD'}</span>
                  </div>
                  <div className="my-task-actions">
                    {task?.status === 'active' && <Link to={`/dashboard/edit-task/${task._id}`} className="task-action-btn edit-btn">✏️ Edit</Link>}
                    {task?.status === 'accepted' && <button onClick={() => handleCompleteTask(task._id)} className="task-action-btn complete-btn">✓ Complete</button>}
                    {task?.status === 'completed' && (
                      <>
                        <button onClick={() => handlePayment(task._id)} className="task-action-btn pay-btn">💳 Pay Now</button>
                        <button onClick={() => setSelectedRatingTask(task)} className="task-action-btn review-btn">⭐ Review</button>
                      </>
                    )}
                    <button onClick={() => handleDeleteTask(task?._id)} className="task-action-btn delete-btn">🗑 Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={pagination.page === 1}
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              >
                Previous
              </button>
              <span className="page-info">Page {pagination.page} of {pagination.totalPages}</span>
              <button
                disabled={pagination.page === pagination.totalPages}
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {selectedRatingTask && (
        <RatingModal
          task={selectedRatingTask}
          onClose={() => setSelectedRatingTask(null)}
          onRatingSubmitted={() => {
            loadTasks();
            setSelectedRatingTask(null);
          }}
        />
      )}
    </div>
  );
};

export default MyTasks;
