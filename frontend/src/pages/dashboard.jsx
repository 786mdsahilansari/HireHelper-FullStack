import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './dashboard.css';

const Dashboard = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, logout: authLogout } = useAuth(); // Get user data and logout from context
  const [searchQuery, setSearchQuery] = useState('');
  
  // Determine active menu based on current path
  const getActiveMenu = () => {
    const path = location.pathname;
    if (path.includes('/my-tasks')) return 'tasks';
    if (path.includes('/requests') && !path.includes('my-requests')) return 'requests';
    if (path.includes('/my-requests')) return 'my-requests';
    if (path.includes('/add-task')) return 'add-task';
    if (path.includes('/settings')) return 'settings';
    return 'feed';
  };
  
  const activeMenu = getActiveMenu();

  // Get user data from context (real logged-in user)
  const user = {
    name: currentUser?.name || 'User',
    email: currentUser?.email || 'user@example.com',
    initials: currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'
  };

  // Mock task data
  const tasks = [
    {
      id: 1,
      title: 'Deep House Cleaning',
      description: 'Need professional cleaning service for a 3-bedroom apartment. Deep cleaning required, including kitchen and bathrooms.',
      category: 'cleaning',
      date: 'Jul 3',
      fullDate: 'Jul 5, 2024',
      time: '9:00 AM - 1:00 PM',
      location: 'Seattle, WA',
      price: '$120',
      provider: { name: 'Jennifer Smith', initials: 'JS' },
      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=250&fit=crop'
    },
    {
      id: 2,
      title: 'Garden Landscaping',
      description: 'Looking for help with backyard garden redesign. Planting, pruning, and general cleanup required.',
      category: 'gardening',
      date: 'Jul 3',
      fullDate: 'Jul 6, 2024',
      time: '10:00 AM - 3:00 PM',
      location: 'Portland, OR',
      price: '$150',
      provider: { name: 'Michael Brown', initials: 'MB' },
      image: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?w=400&h=250&fit=crop'
    },
    {
      id: 3,
      title: 'Room Painting Project',
      description: 'Need help painting two bedrooms. Paint and supplies provided. Looking for someone with painting experience.',
      category: 'painting',
      date: 'Jul 3',
      fullDate: 'Jul 7, 2024',
      time: '8:00 AM - 5:00 PM',
      location: 'Redmond, WA',
      price: '$200',
      provider: { name: 'Emily Chen', initials: 'EC' },
      image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=250&fit=crop'
    },
    {
      id: 4,
      title: 'Furniture Assembly',
      description: 'Need help assembling IKEA furniture. Multiple pieces including bed frame, dresser, and bookshelf.',
      category: 'assembly',
      date: 'Jul 3',
      fullDate: 'Jul 8, 2024',
      time: '2:00 PM - 6:00 PM',
      location: 'Bellevue, WA',
      price: '$100',
      provider: { name: 'David Lee', initials: 'DL' },
      image: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=400&h=250&fit=crop'
    },
    {
      id: 5,
      title: 'Plumbing Repair',
      description: 'Kitchen sink leaking. Need experienced plumber for quick repair. Parts may need to be purchased.',
      category: 'plumbing',
      date: 'Jul 3',
      fullDate: 'Jul 9, 2024',
      time: '1:00 PM - 4:00 PM',
      location: 'Seattle, WA',
      price: '$180',
      provider: { name: 'Robert Wilson', initials: 'RW' },
      image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=400&h=250&fit=crop'
    },
    {
      id: 6,
      title: 'Electrical Work',
      description: 'Need to install new light fixtures in living room and bedroom. Fixtures provided.',
      category: 'electrical',
      date: 'Jul 3',
      fullDate: 'Jul 10, 2024',
      time: '10:00 AM - 2:00 PM',
      location: 'Tacoma, WA',
      price: '$160',
      provider: { name: 'Sarah Johnson', initials: 'SJ' },
      image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=250&fit=crop'
    }
  ];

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
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
          </div>
          <span className="logo-text">HireHelper</span>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <Link 
            to="/dashboard/feed"
            className={`nav-item ${activeMenu === 'feed' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="3" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="14" y="3" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="14" y="14" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="3" y="14" width="7" height="7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Feed</span>
          </Link>

          <Link 
            to="/dashboard/my-tasks"
            className={`nav-item ${activeMenu === 'tasks' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>My Tasks</span>
          </Link>

          <Link 
            to="/dashboard/requests"
            className={`nav-item ${activeMenu === 'requests' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Requests</span>
          </Link>

          <Link 
            to="/dashboard/my-requests"
            className={`nav-item ${activeMenu === 'my-requests' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>My Requests</span>
          </Link>

          <Link 
            to="/dashboard/add-task"
            className={`nav-item ${activeMenu === 'add-task' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Add Task</span>
          </Link>

          <Link 
            to="/dashboard/settings"
            className={`nav-item ${activeMenu === 'settings' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Settings</span>
          </Link>
        </nav>

        {/* User Profile */}
        <div className="sidebar-user">
          <div className="user-avatar">{user.initials}</div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-email">{user.email}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="page-header">
            <h1 className="page-title">Feed</h1>
            <p className="page-subtitle">Find tasks that need help</p>
          </div>
          <div className="top-bar-actions">
            <div className="search-bar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input 
                type="text" 
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="notification-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="notification-dot"></span>
            </button>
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

