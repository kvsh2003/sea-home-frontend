import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../../utils/companyUtils';

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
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

  // Only redirect if we're sure the user is not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  // Check admin role
  if (user.role !== 'admin') {
    // Redirect to appropriate dashboard based on role
    if (user.role === 'furniture_vendor') {
      return <Navigate to="/furniture-vendor/dashboard" replace />;
    } else if (user.role === 'company') {
      // Try to get company name from user object
      if (user.name && user.name.trim() && user.name !== 'company') {
        const companyDashboardUrl = getCompanyDashboardUrl(user.name, user.id || user._id);
        return <Navigate to={companyDashboardUrl} replace />;
      }
      // If no company name available, redirect to user dashboard
      // (RoleBasedRedirect will handle the proper redirect when company data is available)
      return <Navigate to="/user-dashboard" replace />;
    } else if (user.role === 'agent') {
      return <Navigate to="/agent-dashboard" replace />;
    } else {
      return <Navigate to="/user-dashboard" replace />;
    }
  }

  return <>{children}</>;
};

export default AdminRoute; 