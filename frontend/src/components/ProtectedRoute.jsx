/*
  PROTECTED ROUTE COMPONENT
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


  if (!isAuthenticated) {

    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;


