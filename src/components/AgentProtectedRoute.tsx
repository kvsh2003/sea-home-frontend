import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Spin } from 'antd';

interface AgentProtectedRouteProps {
  children: React.ReactNode;
}

const AgentProtectedRoute: React.FC<AgentProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  console.log('🔒 AgentProtectedRoute - Authentication Check:');
  console.log('  - isAuthenticated:', isAuthenticated);
  console.log('  - user:', user);
  console.log('  - user role:', user?.role);
  console.log('  - loading:', loading);
  console.log('  - localStorage seahome_user:', localStorage.getItem('seahome_user'));
  console.log('  - localStorage seahome_token:', localStorage.getItem('seahome_token') ? 'EXISTS' : 'NOT FOUND');

  // Show loading while authentication is being checked
  if (loading) {
    console.log('⏳ AgentProtectedRoute - showing loading spinner');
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
    console.log('❌ AgentProtectedRoute - redirecting to agent signup (not authenticated)');
    return <Navigate to="/agent-signup" replace />;
  }

  // Allow access if user is either:
  // 1. An authenticated user with 'agent' role, OR
  // 2. An authenticated admin
  const hasAccess = user.role === 'agent' || user.role === 'admin';

  if (!hasAccess) {
    console.log('❌ AgentProtectedRoute - redirecting to agent signup (wrong role:', user.role, ')');
    return <Navigate to="/agent-signup" replace />;
  }

  console.log('✅ AgentProtectedRoute - rendering children (access granted for role:', user.role, ')');
  return <>{children}</>;
};

export default AgentProtectedRoute; 