import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/routes/AdminRoute';
import NotificationPopup from './components/NotificationPopup';

// Pages
import Login from './pages/login';
import SignUp from './pages/signup';
import OTP from './pages/otp';
import ForgetPassword from './pages/ForgetPassword';

// Lazy Load Pages
const Dashboard = lazy(() => import('./pages/dashboard'));
const Feed = lazy(() => import('./pages/Feed'));
const MyTasks = lazy(() => import('./pages/MyTasks'));
const Requests = lazy(() => import('./pages/Requests'));
const MyRequests = lazy(() => import('./pages/MyRequests'));
const AddTask = lazy(() => import('./pages/AddTask'));
const EditTask = lazy(() => import('./pages/EditTask'));
const Settings = lazy(() => import('./pages/Settings'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const HelperProfile = lazy(() => import('./pages/HelperProfile'));

// Loading component for Suspense
const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f9fafb' }}>
    <div className="loader-container">
      <div className="loader"></div>
      <p style={{ marginTop: '1rem', color: '#6b7280', fontWeight: '500' }}>Loading HireHelper...</p>
    </div>
    <style>{`
      .loader {
        width: 48px;
        height: 48px;
        border: 5px solid #e5e7eb;
        border-bottom-color: #4f46e5;
        border-radius: 50%;
        display: inline-block;
        box-sizing: border-box;
        animation: rotation 1s linear infinite;
      }
      @keyframes rotation {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/verify-otp" element={<OTP />} />
          <Route path="/forgot-password" element={<ForgetPassword />} />

          {/* Protected Routes - Require Authentication */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard><Feed /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/feed" element={<ProtectedRoute><Dashboard><Feed /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/admin" element={
            <ProtectedRoute>
              <AdminRoute>
                <Dashboard><AdminDashboard /></Dashboard>
              </AdminRoute>
            </ProtectedRoute>
          } />
          <Route path="/dashboard/my-tasks" element={<ProtectedRoute><Dashboard><MyTasks /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/edit-task/:id" element={<ProtectedRoute><Dashboard><EditTask /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/requests" element={<ProtectedRoute><Dashboard><Requests /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/my-requests" element={<ProtectedRoute><Dashboard><MyRequests /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/add-task" element={<ProtectedRoute><Dashboard><AddTask /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/settings" element={<ProtectedRoute><Dashboard><Settings /></Dashboard></ProtectedRoute>} />
          <Route path="/dashboard/helper/:helperId" element={<ProtectedRoute><Dashboard><HelperProfile /></Dashboard></ProtectedRoute>} />

          {/* Catch all - Redirect to feed */}
          <Route path="*" element={<Navigate to="/dashboard/feed" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

function App() {
  return (
    <AuthProvider>
      <SearchProvider>
        <SocketProvider>
          <Router>
            <NotificationPopup />
            <AnimatedRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: '#fff',
                  color: '#1f2937',
                  borderRadius: '0.75rem',
                  padding: '1rem 1.25rem',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  fontSize: '0.9375rem',
                  fontWeight: '500',
                },
                success: {
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </Router>
        </SocketProvider>
      </SearchProvider>
    </AuthProvider>
  );
}

export default App;
