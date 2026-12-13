import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../../utils/companyUtils';
import { getUserDashboardUrl } from '../../utils/userUtils';

interface MarketingRouteProps {
  children: React.ReactNode;
}

/**
 * Allows access to marketing dashboard for users with role "marketing" (or "admin").
 */
const MarketingRoute: React.FC<MarketingRouteProps> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          fontSize: '16px',
          color: '#666',
        }}
      >
        Loading...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== 'marketing' && user.role !== 'admin') {
    // Redirect to appropriate dashboard based on role
    if (user.role === 'furniture_vendor') {
      return <Navigate to="/furniture-vendor/dashboard" replace />;
    } else if (user.role === 'company') {
      if (user.name && user.name.trim() && user.name !== 'company') {
        const companyDashboardUrl = getCompanyDashboardUrl(user.name, user.id || user._id);
        return <Navigate to={companyDashboardUrl} replace />;
      }
      const userDashboardUrl = user.name ? getUserDashboardUrl(user.name) : '/user-dashboard';
      return <Navigate to={userDashboardUrl} replace />;
    } else if (user.role === 'agent') {
      return <Navigate to="/agent-dashboard" replace />;
    } else {
      const userDashboardUrl = user.name ? getUserDashboardUrl(user.name) : '/user-dashboard';
      return <Navigate to={userDashboardUrl} replace />;
    }
  }

  return <>{children}</>;
};

export default MarketingRoute;

