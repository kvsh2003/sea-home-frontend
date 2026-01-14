import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../utils/companyUtils';

interface RoleBasedRedirectProps {
  children: React.ReactNode;
}

const RoleBasedRedirect: React.FC<RoleBasedRedirectProps> = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      const currentPath = window.location.pathname;
      
      // If admin user is on user dashboard, redirect to admin dashboard
      if (user.role === 'admin' && currentPath === '/user-dashboard') {
        navigate('/admin', { replace: true });
        return;
      }
      
      // If company user is on user dashboard, redirect to company dashboard
      if (user.role === 'company' && currentPath === '/user-dashboard') {
        if (user.name) {
          const companyDashboardUrl = getCompanyDashboardUrl(user.name);
          navigate(companyDashboardUrl, { replace: true });
        } else {
          // Fallback: try to get company name from API or redirect to home
          navigate('/', { replace: true });
        }
        return;
      }
      
      // If agent user is on user dashboard, redirect to agent dashboard
      if (user.role === 'agent' && currentPath === '/user-dashboard') {
        navigate('/agent-dashboard', { replace: true });
        return;
      }
      
      // If furniture vendor user is on user dashboard, redirect to furniture vendor dashboard
      if (user.role === 'furniture_vendor' && currentPath === '/user-dashboard') {
        navigate('/furniture-vendor/dashboard', { replace: true });
        return;
      }
      
      // If regular user is on admin routes, redirect to user dashboard
      if (user.role === 'user' && currentPath.startsWith('/admin')) {
        navigate('/user-dashboard', { replace: true });
        return;
      }
      
      // If agent user is on admin routes, redirect to agent dashboard
      if (user.role === 'agent' && currentPath.startsWith('/admin')) {
        navigate('/agent-dashboard', { replace: true });
        return;
      }
      
      // If furniture vendor user is on admin routes, redirect to furniture vendor dashboard
      if (user.role === 'furniture_vendor' && currentPath.startsWith('/admin')) {
        navigate('/furniture-vendor/dashboard', { replace: true });
        return;
      }
    }
  }, [user, isAuthenticated, loading, navigate]);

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

  return <>{children}</>;
};

export default RoleBasedRedirect;
