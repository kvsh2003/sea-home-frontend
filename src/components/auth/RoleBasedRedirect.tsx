import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../../utils/companyUtils';
import { getUserDashboardUrl } from '../../utils/userUtils';
import { getAgentDashboardUrl } from '../../utils/agentUtils';
import { API_BASE_URL } from '../../config/api';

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
        const redirectToCompanyDashboard = async () => {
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
                  navigate(companyDashboardUrl, { replace: true });
                  return;
                }
              }
            }
            
            // Fallback: use user name if available
            if (user.name && user.name.trim() && user.name !== 'company') {
              const companyDashboardUrl = getCompanyDashboardUrl(user.name, user.id || user._id);
              navigate(companyDashboardUrl, { replace: true });
              return;
            }
            
            // If no company name available, stay on user dashboard
            // (New companies might not have company data yet)
            console.log('⚠️ Company name not available, staying on user dashboard');
          } catch (error) {
            console.warn('Error fetching company data for redirect:', error);
            // Stay on user dashboard if there's an error
          }
        };
        
        redirectToCompanyDashboard();
        return;
      }
      
      // If agent user is on user dashboard, redirect to agent-specific dashboard
      if (user.role === 'agent' && currentPath === '/user-dashboard') {
        const agentDashboardUrl = getAgentDashboardUrl(user.name);
        navigate(agentDashboardUrl, { replace: true });
        return;
      }

      // If marketing user is on user dashboard, redirect to marketing dashboard
      if (user.role === 'marketing' && currentPath === '/user-dashboard') {
        navigate('/marketing', { replace: true });
        return;
      }
      
      // If furniture vendor user is on user dashboard, redirect to furniture vendor dashboard
      if (user.role === 'furniture_vendor' && currentPath === '/user-dashboard') {
        navigate('/furniture-vendor/dashboard', { replace: true });
        return;
      }
      
      // If regular user is on legacy /user-dashboard route, redirect to their user-specific dashboard
      if (user.role === 'user' && currentPath === '/user-dashboard') {
        const userDashboardUrl = getUserDashboardUrl(user.name);
        console.log('🔄 Redirecting regular user from legacy route to:', userDashboardUrl);
        navigate(userDashboardUrl, { replace: true });
        return;
      }
      
      // If regular user is on admin routes, redirect to user dashboard
      if (user.role === 'user' && currentPath.startsWith('/admin')) {
        const userDashboardUrl = getUserDashboardUrl(user.name);
        navigate(userDashboardUrl, { replace: true });
        return;
      }

      // If marketing user is on admin routes, redirect to marketing dashboard
      if (user.role === 'marketing' && currentPath.startsWith('/admin')) {
        navigate('/marketing', { replace: true });
        return;
      }
      
      // If agent user is on admin routes, redirect to agent-specific dashboard
      if (user.role === 'agent' && currentPath.startsWith('/admin')) {
        const agentDashboardUrl = getAgentDashboardUrl(user.name);
        navigate(agentDashboardUrl, { replace: true });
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
