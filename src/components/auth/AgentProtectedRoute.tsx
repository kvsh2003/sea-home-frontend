import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Spin } from 'antd';

interface AgentProtectedRouteProps {
  children: React.ReactNode;
}

const AgentProtectedRoute: React.FC<AgentProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Show loading while authentication is being checked
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Spin size="large" />
      </div>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  // Allow access if user is either:
  // 1. An authenticated user with 'agent' role, OR
  // 2. An authenticated admin
  const hasAccess = user.role === 'agent' || user.role === 'admin';

  if (!hasAccess) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default AgentProtectedRoute; 