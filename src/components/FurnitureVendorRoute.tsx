import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface FurnitureVendorRouteProps {
  children: React.ReactNode;
}

const FurnitureVendorRoute: React.FC<FurnitureVendorRouteProps> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Show loading while authentication is being checked
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '16px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  // Check if user has the correct role (only furniture vendor users should access)
  if (user.role !== 'furniture_vendor') {
    // Redirect admin users to admin dashboard
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    // Redirect company users to company dashboard
    if (user.role === 'company') {
      return <Navigate to="/company-dashboard" replace />;
    }
    // Redirect agent users to agent dashboard
    if (user.role === 'agent') {
      return <Navigate to="/agent-dashboard" replace />;
    }
    // Redirect regular users to user dashboard
    return <Navigate to="/user-dashboard" replace />;
  }

  return <>{children}</>;
};

export default FurnitureVendorRoute;
