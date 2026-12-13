import React from 'react';
import { Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { useFurnitureVendorAuth } from '../../contexts/FurnitureVendorAuthContext';
import { useAuth } from '../../contexts/AuthContext';

interface FurnitureVendorProtectedRouteProps {
  children: React.ReactNode;
}

const FurnitureVendorProtectedRoute: React.FC<FurnitureVendorProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated: isFurnitureVendorAuthenticated, loading: vendorLoading } = useFurnitureVendorAuth();
  const { isAuthenticated: isAdminAuthenticated, user, loading: adminLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (vendorLoading || adminLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <Spin size="large" />
      </div>
    );
  }

  // Allow access if:
  // 1. User is authenticated as a furniture vendor, OR
  // 2. User is authenticated as an admin
  const hasAccess = isFurnitureVendorAuthenticated || (isAdminAuthenticated && user?.role === 'admin');

  if (!hasAccess) {
    return <Navigate to="/furniture-vendor/login" replace />;
  }

  return <>{children}</>;
};

export default FurnitureVendorProtectedRoute;

