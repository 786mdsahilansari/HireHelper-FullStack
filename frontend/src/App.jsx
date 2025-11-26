import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/login';
import SignUp from './pages/signup';
import OTP from './pages/otp';
import ForgetPassword from './pages/ForgetPassword';
import Dashboard from './pages/dashboard';
import Feed from './pages/Feed';
import MyTasks from './pages/MyTasks';
import Requests from './pages/Requests';
import MyRequests from './pages/MyRequests';
import AddTask from './pages/AddTask';
import Settings from './pages/Settings';

function AnimatedRoutes() {
  const location = useLocation();

  return (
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
        <Route path="/dashboard/my-tasks" element={<ProtectedRoute><Dashboard><MyTasks /></Dashboard></ProtectedRoute>} />
        <Route path="/dashboard/requests" element={<ProtectedRoute><Dashboard><Requests /></Dashboard></ProtectedRoute>} />
        <Route path="/dashboard/my-requests" element={<ProtectedRoute><Dashboard><MyRequests /></Dashboard></ProtectedRoute>} />
        <Route path="/dashboard/add-task" element={<ProtectedRoute><Dashboard><AddTask /></Dashboard></ProtectedRoute>} />
        <Route path="/dashboard/settings" element={<ProtectedRoute><Dashboard><Settings /></Dashboard></ProtectedRoute>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AnimatedRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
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
    </AuthProvider>
  );
}

export default App;

