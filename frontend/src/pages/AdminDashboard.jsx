import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import * as adminAPI from '../api/adminAPI';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    // Reset pagination when tab changes
    setPagination(p => ({ ...p, page: 1 }));
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
    else if (activeTab === 'tasks') loadTasks();
    else if (activeTab === 'activity') loadActivityLogs();
    else if (activeTab === 'ratings') loadRatings();
  }, [activeTab, pagination.page]);

  const loadStats = async () => {
    try {
      const data = await adminAPI.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Load stats error:', error);
      toast.error(error.message || 'Failed to load stats');
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getAllUsers(pagination.page, 10);
      const usersData = data?.users || data?.data || [];
      setUsers(Array.isArray(usersData) ? usersData : []);
      setPagination({
        page: data?.pagination?.page || 1,
        totalPages: data?.pagination?.pages || 1
      });
    } catch (error) {
      console.error('Load users error:', error);
      setUsers([]);
      toast.error(error.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getAllTasks(pagination.page, 10);
      const tasksData = data?.tasks || data?.data || [];
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setPagination({
        page: data?.pagination?.page || 1,
        totalPages: data?.pagination?.pages || 1
      });
    } catch (error) {
      console.error('Load tasks error:', error);
      setTasks([]);
      toast.error(error.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const loadActivityLogs = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getActivityLogs(pagination.page, 20);
      const logsData = data?.logs || data?.data || [];
      setActivityLogs(Array.isArray(logsData) ? logsData : []);
      setPagination({
        page: data?.pagination?.page || 1,
        totalPages: data?.pagination?.pages || 1
      });
    } catch (error) {
      console.error('Load activity logs error:', error);
      setActivityLogs([]);
      toast.error(error.message || 'Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  const loadRatings = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getAllRatings(pagination.page, 10);
      const ratingsData = data?.ratings || data?.data || [];
      setRatings(Array.isArray(ratingsData) ? ratingsData : []);
      setPagination({
        page: data?.pagination?.page || 1,
        totalPages: data?.pagination?.pages || 1
      });
    } catch (error) {
      console.error('Load ratings error:', error);
      setRatings([]);
      toast.error(error.message || 'Failed to load ratings');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId) => {
    try {
      await adminAPI.toggleBlockUser(userId);
      toast.success('User status updated');
      loadUsers();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) return;
    try {
      await adminAPI.deleteTask(taskId);
      toast.success('Task deleted successfully');
      loadTasks();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const renderStats = () => (
    <div className="admin-stats-container">
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-value">{stats?.totalUsers || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <p className="stat-value">{stats?.totalTasks || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Active Tasks</h3>
          <p className="stat-value">{stats?.activeTasks || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Completed Tasks</h3>
          <p className="stat-value">{stats?.completedTasks || 0}</p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-wrapper">
          <h3>Task Distribution</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Active', value: stats?.activeTasks || 0 },
                    { name: 'Completed', value: stats?.completedTasks || 0 },
                    { name: 'Accepted', value: stats?.acceptedTasks || 0 },
                    { name: 'Cancelled', value: stats?.cancelledTasks || 0 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#4f46e5" />
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-wrapper">
          <h3>Requests Overview</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { name: 'Total Requests', value: stats?.totalRequests || 0 },
                  { name: 'Pending', value: stats?.pendingRequests || 0 },
                  { name: 'Accepted', value: stats?.acceptedRequests || 0 }
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-wrapper">
          <h3>Revenue Trend</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.revenueTrend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-wrapper">
          <h3>Tasks by Location</h3>
          <div className="chart-container">
            {(() => {
              const locationData = stats?.locationStats || [];
              const rowHeight = 36;
              const chartHeight = Math.max(260, locationData.length * rowHeight + 40);
              const LocationTick = ({ x, y, payload }) => {
                const label = payload.value || '';
                const truncated = label.length > 28 ? label.slice(0, 26) + '…' : label;
                return (
                  <g transform={`translate(${x},${y})`}>
                    <title>{label}</title>
                    <text
                      x={-8}
                      y={0}
                      dy={4}
                      textAnchor="end"
                      fill="#374151"
                      fontSize={12}
                      fontFamily="inherit"
                    >
                      {truncated}
                    </text>
                  </g>
                );
              };
              return (
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <BarChart
                    data={locationData}
                    layout="vertical"
                    margin={{ top: 4, right: 24, bottom: 4, left: 220 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={220}
                      tick={<LocationTick />}
                    />
                    <Tooltip formatter={(value) => [value, 'Tasks']} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <div className="admin-tabs">
        <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => setActiveTab('stats')}>Stats</button>
        <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>Users</button>
        <button className={activeTab === 'tasks' ? 'active' : ''} onClick={() => setActiveTab('tasks')}>Tasks</button>
        <button className={activeTab === 'activity' ? 'active' : ''} onClick={() => setActiveTab('activity')}>Activity</button>
        <button className={activeTab === 'ratings' ? 'active' : ''} onClick={() => setActiveTab('ratings')}>Ratings</button>
      </div>

      <div className="admin-tab-content">
        {activeTab === 'stats' && stats && renderStats()}

        {activeTab !== 'stats' && (
          <div className="admin-table-container">
            {loading ? (
              <div className="admin-loading-state">
                <div className="admin-spinner"></div>
                <p>Scaling data...</p>
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="admin-table">
                    {activeTab === 'users' && (
                      <>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.length > 0 ? users.map(user => (
                            <tr key={user._id}>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td><span className={`badge ${user.role}`}>{user.role}</span></td>
                              <td><span className={`badge ${user.isBlocked ? 'blocked' : 'active'}`}>{user.isBlocked ? 'Blocked' : 'Active'}</span></td>
                              <td>
                                <button className="btn-action" onClick={() => handleBlockUser(user._id)}>
                                  {user.isBlocked ? 'Unblock' : 'Block'}
                                </button>
                              </td>
                            </tr>
                          )) : <tr><td colSpan="5" className="empty-row">No users found</td></tr>}
                        </tbody>
                      </>
                    )}

                    {activeTab === 'tasks' && (
                      <>
                        <thead>
                          <tr>
                            <th>Title</th>
                            <th>Owner</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tasks.length > 0 ? tasks.map(task => (
                            <tr key={task._id}>
                              <td>{task.title}</td>
                              <td>{task.user?.name || 'Unknown'}</td>
                              <td><span className="badge">{task.category || 'General'}</span></td>
                              <td><span className={`badge ${task.status}`}>{task.status}</span></td>
                              <td>
                                <button className="btn-action delete" onClick={() => handleDeleteTask(task._id)}>Delete</button>
                              </td>
                            </tr>
                          )) : <tr><td colSpan="5" className="empty-row">No tasks found</td></tr>}
                        </tbody>
                      </>
                    )}

                    {activeTab === 'activity' && (
                      <>
                        <thead>
                          <tr>
                            <th>User</th>
                            <th>Action</th>
                            <th>Details</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activityLogs.length > 0 ? activityLogs.map(log => (
                            <tr key={log._id}>
                              <td>{log.user?.name || 'System'}</td>
                              <td><span className="badge action">{log.action?.replace(/_/g, ' ')}</span></td>
                              <td>{log.details}</td>
                              <td>{new Date(log.createdAt).toLocaleString()}</td>
                            </tr>
                          )) : <tr><td colSpan="4" className="empty-row">No activity logs found</td></tr>}
                        </tbody>
                      </>
                    )}

                    {activeTab === 'ratings' && (
                      <>
                        <thead>
                          <tr>
                            <th>Reviewer</th>
                            <th>Reviewed</th>
                            <th>Rating</th>
                            <th>Review</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ratings.length > 0 ? ratings.map(rating => (
                            <tr key={rating._id}>
                              <td>{rating.user?.name || 'Unknown'}</td>
                              <td>{rating.helper?.name || 'Unknown'}</td>
                              <td>
                                <div className="stars-ui">
                                  {'★'.repeat(rating.rating)}{'☆'.repeat(5 - rating.rating)}
                                </div>
                              </td>
                              <td className="review-text-cell">{rating.review}</td>
                              <td>{new Date(rating.createdAt).toLocaleDateString()}</td>
                            </tr>
                          )) : <tr><td colSpan="5" className="empty-row">No ratings found</td></tr>}
                        </tbody>
                      </>
                    )}
                  </table>
                </div>

                {pagination.totalPages > 1 && (
                  <div className="admin-pagination">
                    <button
                      disabled={pagination.page === 1}
                      onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                      className="pagination-btn"
                    >
                      Previous
                    </button>
                    <span className="pagination-info">Page {pagination.page} of {pagination.totalPages}</span>
                    <button
                      disabled={pagination.page === pagination.totalPages}
                      onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                      className="pagination-btn"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
