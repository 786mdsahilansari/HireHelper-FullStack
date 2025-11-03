/**
 * PROTECTED ROUTE COMPONENT
 * 
 * This component acts as a "security guard" for your routes.
 * It checks if the user is authenticated before allowing access.
 * 
 * How it works:
 * - If user IS logged in → Show the page
 * - If user is NOT logged in → Redirect to login page
 * 
 * Usage in App.jsx:
 * <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute Component
 * 
 * @param {ReactNode} children - The component to protect (e.g., Dashboard)
 * @returns {ReactNode} - Either the protected component or redirect to login
 */
const ProtectedRoute = ({ children }) => {
  // Get authentication status from context
  const { isAuthenticated, loading } = useAuth();

  /**
   * STEP 1: Check if still loading (checking authentication)
   * 
   * When app first loads, we check localStorage for existing session
   * During this check, we show nothing (or a loading spinner)
   * This prevents a flash of the login screen before detecting the user is logged in
   */
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontSize: '1.5rem',
        color: '#6b7280'
      }}>
        Loading...
      </div>
    );
  }

  /**
   * STEP 2: Check if user is authenticated
   * 
   * isAuthenticated = true if user has valid token + user data
   * isAuthenticated = false if no token or no user data
   */
  if (!isAuthenticated) {
    /**
     * User is NOT logged in
     * Redirect them to login page
     * 
     * <Navigate> is React Router's way of redirecting
     * replace={true} means don't add to browser history
     * (so clicking "back" won't bring them back to this page)
     */
    return <Navigate to="/login" replace />;
  }

  /**
   * STEP 3: User IS authenticated
   * Show the protected content (children)
   * 
   * "children" is whatever component was wrapped in <ProtectedRoute>
   * For example: <Dashboard />, <Settings />, etc.
   */
  return children;
};

export default ProtectedRoute;


