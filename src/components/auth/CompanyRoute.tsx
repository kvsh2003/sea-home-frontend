import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface CompanyRouteProps {
  children: React.ReactNode;
}

const CompanyRoute: React.FC<CompanyRouteProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Check if user has the correct role (only company users should access)
  if (user?.role !== 'company') {
    // Redirect admin users to admin dashboard instead of company dashboard
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    // Redirect other users to home page
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default CompanyRoute;
