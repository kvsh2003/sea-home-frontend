import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../../utils/companyUtils';
import { getUserDashboardUrl } from '../../utils/userUtils';
import { API_BASE_URL } from '../../config/api';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const [redirecting, setRedirecting] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  useEffect(() => {
    // Redirect company users to company dashboard if they're trying to access user dashboard
    if (!loading && isAuthenticated && user && (user.role === 'company' || (user.role as string) === 'company_agent') && window.location.pathname === '/user-dashboard') {
      const redirectToCompanyDashboard = async () => {
        setRedirecting(true);
        try {
          // First try to get company name from API
          const token = localStorage.getItem('seahome_token');
          if (token) {
            const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            });
            
            if (response.ok) {
              const data = await response.json();
              if (data.success && data.data?.name) {
                const companyDashboardUrl = getCompanyDashboardUrl(data.data.name, user.id || user._id);
                setRedirectUrl(companyDashboardUrl);
                return;
              }
            }
          }
          
          // Fallback: use user name if available
          if (user.name && user.name.trim() && user.name !== 'company') {
            const companyDashboardUrl = getCompanyDashboardUrl(user.name, user.id || user._id);
            setRedirectUrl(companyDashboardUrl);
            return;
          }
          
          // If no company name available, allow rendering (RoleBasedRedirect will handle it)
          setRedirecting(false);
        } catch (error) {
          console.warn('Error fetching company data for redirect:', error);
          setRedirecting(false);
        }
      };
      
      redirectToCompanyDashboard();
    }
  }, [loading, isAuthenticated, user]);

  if (loading || redirecting) {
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

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // Redirect admin users to admin dashboard if they're trying to access user dashboard
  if (user?.role === 'admin' && window.location.pathname === '/user-dashboard') {
    return <Navigate to="/admin" replace />;
  }

  // Redirect company users to company dashboard if redirect URL is set
  if (redirectUrl) {
    return <Navigate to={redirectUrl} replace />;
  }

  // Redirect furniture vendor users to furniture vendor dashboard if they're trying to access user dashboard
  if (user?.role === 'furniture_vendor' && window.location.pathname === '/user-dashboard') {
    return <Navigate to="/furniture-vendor/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute; 