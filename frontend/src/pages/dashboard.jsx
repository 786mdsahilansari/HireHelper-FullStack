import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { getNotifications, getUnreadCount, markAsRead, deleteNotification } from '../api/notificationAPI';
import './dashboard.css';

const Dashboard = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, logout: authLogout } = useAuth(); // Get user data and logout from context
  const { searchQuery, setSearchQuery } = useSearch();
  const [profilePic, setProfilePic] = useState(null);

  // Notification state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const notificationRef = useRef(null);

  // Determine active menu based on current path
  const getActiveMenu = () => {
    const path = location.pathname;
    if (path.includes('/admin')) return 'admin';
    if (path.includes('/my-tasks')) return 'tasks';
    if (path.includes('/requests') && !path.includes('my-requests')) return 'requests';
    if (path.includes('/my-requests')) return 'my-requests';
    if (path.includes('/add-task')) return 'add-task';
    if (path.includes('/settings')) return 'settings';
    return 'feed';
  };

  const activeMenu = getActiveMenu();

  // Get page title and subtitle based on active menu
  const getPageInfo = () => {
    switch (activeMenu) {
      case 'admin':
        return { title: 'Admin Dashboard', subtitle: 'Manage platform' };
      case 'tasks':
        return { title: 'My Tasks', subtitle: 'Manage your posted tasks' };
      case 'requests':
        return { title: 'Requests', subtitle: 'View requests from helpers' };
      case 'my-requests':
        return { title: 'My Requests', subtitle: 'Tasks you applied for' };
      case 'add-task':
        return { title: 'Add Task', subtitle: 'Create a new task' };
      case 'settings':
        return { title: 'Settings', subtitle: 'Manage your account' };
      default:
        return { title: 'Feed', subtitle: 'Find tasks that need help' };
    }
  };

  const pageInfo = getPageInfo();

  // Get user data from context (real logged-in user)
  const user = {
    name: currentUser?.name || 'User',
    email: currentUser?.email || 'user@example.com',
    initials: currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'
  };

  // Fetch unread count on mount and periodically
  useEffect(() => {
    fetchUnreadCount();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Load profile picture and listen for updates
  useEffect(() => {
    const loadProfilePic = () => {
      const savedProfilePic = localStorage.getItem('hirehelper_profilePic');
      if (savedProfilePic) {
        setProfilePic(savedProfilePic);
      }
    };

    // Load on mount
    loadProfilePic();

    // Listen for profile updates
    window.addEventListener('profileUpdated', loadProfilePic);

    return () => {
      window.removeEventListener('profileUpdated', loadProfilePic);
    };
  }, []);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const data = await getUnreadCount();
      setUnreadCount(data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  // Fetch all notifications
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const data = await getNotifications();
      setNotifications(data.notifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Toggle notification dropdown
  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      fetchNotifications();
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId);
      // Update local state
      setNotifications(notifications.map(n =>
        n._id === notificationId ? { ...n, isRead: true } : n
      ));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Delete notification
  const handleDeleteNotification = async (notificationId, isRead, event) => {
    // Stop event propagation to prevent notification click
    event.stopPropagation();

    try {
      await deleteNotification(notificationId);
      // Update local state - remove the deleted notification
      setNotifications(notifications.filter(n => n._id !== notificationId));

      // Update unread count if the deleted notification was unread
      if (!isRead) {
        setUnreadCount(Math.max(0, unreadCount - 1));
      }

      toast.success('Notification deleted');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const handleLogout = () => {
    // Call logout function from AuthContext
    // This will clear token and user data
    authLogout();

    // Show success message
    toast.success('Logged out successfully!');

    // Navigate to login page
    setTimeout(() => {
      navigate('/login');
    }, 500);
  };

  return (
    <div className="dashboard-container">
      {/* Left Sidebar */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
          </div>
          <span className="logo-text">HireHelper</span>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {currentUser?.role === 'admin' && (
            <Link
              to="/dashboard/admin"
              className={`nav-item ${activeMenu === 'admin' ? 'active' : ''}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Admin</span>
            </Link>
          )}
          <Link
            to="/dashboard/feed"
            className={`nav-item ${activeMenu === 'feed' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="3" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="14" y="3" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="14" y="14" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="3" y="14" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Feed</span>
          </Link>

          <Link
            to="/dashboard/my-tasks"
            className={`nav-item ${activeMenu === 'tasks' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>My Tasks</span>
          </Link>

          <Link
            to="/dashboard/requests"
            className={`nav-item ${activeMenu === 'requests' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Requests</span>
          </Link>

          <Link
            to="/dashboard/my-requests"
            className={`nav-item ${activeMenu === 'my-requests' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>My Requests</span>
          </Link>

          <Link
            to="/dashboard/add-task"
            className={`nav-item ${activeMenu === 'add-task' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Add Task</span>
          </Link>

          <Link
            to="/dashboard/settings"
            className={`nav-item ${activeMenu === 'settings' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Settings</span>
          </Link>
        </nav>

        {/* User Profile */}
        <div className="sidebar-user">
          <div className="user-avatar">
            {profilePic ? (
              <img src={profilePic} alt="Profile" className="user-avatar-img" />
            ) : (
              user.initials
            )}
          </div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-email">{user.email}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="page-header">
            <h1 className="page-title">{pageInfo.title}</h1>
            <p className="page-subtitle">{pageInfo.subtitle}</p>
          </div>
          <div className="top-bar-actions">
            <div className="search-bar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="notification-container" ref={notificationRef}>
              <button className="notification-btn" onClick={handleNotificationClick}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h3>Notifications</h3>
                  </div>

                  <div className="notification-list">
                    {loadingNotifications ? (
                      <div className="notification-loading">Loading...</div>
                    ) : notifications.length === 0 ? (
                      <div className="notification-empty">No notifications yet</div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification._id}
                          className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                          onClick={() => {
                            if (!notification.isRead) {
                              handleMarkAsRead(notification._id);
                            }
                            // Navigate based on notification type
                            if (notification.type === 'new_request') {
                              navigate('/dashboard/requests');
                            } else {
                              navigate('/dashboard/my-requests');
                            }
                            setShowNotifications(false);
                          }}
                        >
                          <div className="notification-content">
                            <p className="notification-message">{notification.message}</p>
                          </div>
                          <button
                            className="notification-delete-btn"
                            onClick={(e) => handleDeleteNotification(notification._id, notification.isRead, e)}
                            title="Delete notification"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        {children ? (
          children
        ) : (
          <div className="task-feed">
            {/* Task cards will be added later */}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;

