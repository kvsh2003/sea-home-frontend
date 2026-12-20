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

  // Check if user has the correct role (company owners and company sub-agents)
  const roleStr = String(user?.role || '');
  if (roleStr !== 'company' && roleStr !== 'company_agent') {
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
