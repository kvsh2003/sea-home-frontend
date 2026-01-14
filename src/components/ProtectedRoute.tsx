import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../utils/companyUtils';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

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

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Redirect admin users to admin dashboard if they're trying to access user dashboard
  if (user?.role === 'admin' && window.location.pathname === '/user-dashboard') {
    return <Navigate to="/admin" replace />;
  }

  // Redirect company users to company dashboard if they're trying to access user dashboard
  if (user?.role === 'company' && window.location.pathname === '/user-dashboard') {
    // Try to get company name from user object or API
    if (user.name && user.name.trim() && user.name !== 'company') {
      const companyDashboardUrl = getCompanyDashboardUrl(user.name);
      return <Navigate to={companyDashboardUrl} replace />;
    }
    // If no company name available, stay on user dashboard
    // (New companies might not have company data yet - RoleBasedRedirect will handle it)
    return <>{children}</>;
  }

  // Redirect furniture vendor users to furniture vendor dashboard if they're trying to access user dashboard
  if (user?.role === 'furniture_vendor' && window.location.pathname === '/user-dashboard') {
    return <Navigate to="/furniture-vendor/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute; 