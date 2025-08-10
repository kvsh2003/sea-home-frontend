import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { useAuth } from '../contexts/AuthContext';
import { Spin } from 'antd';

interface AgentProtectedRouteProps {
  children: React.ReactNode;
}

const AgentProtectedRoute: React.FC<AgentProtectedRouteProps> = ({ children }) => {
  const { isAgentAuthenticated, loading: agentLoading } = useAgentAuth();
  const { isAuthenticated, user, loading: userLoading } = useAuth();

  console.log('AgentProtectedRoute - isAgentAuthenticated:', isAgentAuthenticated, 'agentLoading:', agentLoading);
  console.log('AgentProtectedRoute - isAuthenticated:', isAuthenticated, 'user role:', user?.role, 'userLoading:', userLoading);

  // Show loading if either auth system is loading
  if (agentLoading || userLoading) {
    console.log('AgentProtectedRoute - showing loading spinner');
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

  // Allow access if user is either:
  // 1. An authenticated agent, OR
  // 2. An authenticated admin
  const hasAccess = isAgentAuthenticated || (isAuthenticated && user?.role === 'admin');

  if (!hasAccess) {
    console.log('AgentProtectedRoute - redirecting to agent login (no access)');
    return <Navigate to="/agent-login" replace />;
  }

  console.log('AgentProtectedRoute - rendering children (access granted)');
  return <>{children}</>;
};

export default AgentProtectedRoute; 