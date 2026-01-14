import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCompanyDashboardUrl } from '../utils/companyUtils';

interface FurnitureVendorRouteProps {
  children: React.ReactNode;
}

const FurnitureVendorRoute: React.FC<FurnitureVendorRouteProps> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Debug authentication state
  console.log('🔍 FurnitureVendorRoute Debug:');
  console.log('  - isAuthenticated:', isAuthenticated);
  console.log('  - user:', user);
  console.log('  - user.role:', user?.role);
  console.log('  - loading:', loading);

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
    console.log('❌ User not authenticated, redirecting to home');
    return <Navigate to="/" replace />;
  }

  // Check if user has the correct role (only furniture vendor users should access)
  if (user.role !== 'furniture_vendor') {
    console.log('❌ User role is not furniture_vendor:', user.role);
    
    // Redirect admin users to admin dashboard
    if (user.role === 'admin') {
      console.log('🔄 Redirecting admin to admin dashboard');
      return <Navigate to="/admin" replace />;
    }
    // Redirect company users to company dashboard
    if (user.role === 'company') {
      console.log('🔄 Redirecting company to company dashboard');
      if (user.name) {
        const companyDashboardUrl = getCompanyDashboardUrl(user.name);
        return <Navigate to={companyDashboardUrl} replace />;
      }
      // Fallback if no company name
      return <Navigate to="/" replace />;
    }
    // Redirect agent users to agent dashboard
    if (user.role === 'agent') {
      console.log('🔄 Redirecting agent to agent dashboard');
      return <Navigate to="/agent-dashboard" replace />;
    }
    // Redirect regular users to user dashboard
    console.log('🔄 Redirecting regular user to user dashboard');
    return <Navigate to="/user-dashboard" replace />;
  }

  console.log('✅ User has furniture_vendor role, allowing access');
  return <>{children}</>;
};

export default FurnitureVendorRoute;
