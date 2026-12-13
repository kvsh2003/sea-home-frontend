import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAgentAuth } from '../../contexts/AgentAuthContext';
import { useAuth } from '../../contexts/AuthContext';
import { agentNameToSlug } from '../../utils/agentUtils';

interface AgentRedirectProps {
  children: React.ReactNode;
}

/**
 * Get display name for redirect: prefer agent context, fallback to user (when logged in as agent via main login).
 */
function getAgentDisplayName(agent: { name?: string } | null, user: { name?: string; role?: string } | null): string | null {
  if (agent?.name) return agent.name;
  if (user?.role === 'agent' && user?.name) return user.name;
  return null;
}

/**
 * Component that redirects agents from legacy routes to agent-specific dashboard URLs
 */
const AgentRedirect: React.FC<AgentRedirectProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { agent, loading: agentAuthLoading } = useAgentAuth();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    // Wait for both auth and agent auth to settle (agent auth can stay null if user logged in via main login)
    if (authLoading) {
      return;
    }
    // Must have a user with agent role to be on this route (AgentProtectedRoute already checked)
    if (!user || user.role !== 'agent') {
      return;
    }

    const displayName = getAgentDisplayName(agent, user);
    if (!displayName) {
      return;
    }

    const currentPath = location.pathname;
    if (currentPath !== '/agent-dashboard' && !currentPath.startsWith('/agent-dashboard/')) {
      return;
    }

    const slug = agentNameToSlug(displayName);
    if (!slug) {
      return;
    }

    const subRoute = currentPath.replace('/agent-dashboard', '');
    const correctUrl = `/${slug}/agent-dashboard${subRoute}`;
    console.log('🔄 AgentRedirect: Redirecting from legacy route:', currentPath, '→', correctUrl);
    navigate(correctUrl, { replace: true });
  }, [agent, user, authLoading, agentAuthLoading, navigate, location.pathname]);

  if (authLoading) {
    return null;
  }

  return <>{children}</>;
};

export default AgentRedirect;
