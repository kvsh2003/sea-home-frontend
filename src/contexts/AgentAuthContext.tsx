import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL } from '../config/api';

interface Agent {
  id: string;
  name: string;
  email: string;
  role: 'agent';
  avatar?: string;
  agentId?: string;
  phone?: string;
  isVerified?: boolean;
}

interface AgentSignupData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'agent';
}

interface AgentAuthContextType {
  agent: Agent | null;
  isAgentAuthenticated: boolean;
  agentLogin: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  agentLogout: () => void;
  agentSignup: (agentData: AgentSignupData) => Promise<{ success: boolean; message?: string }>;
  updateAgent: (agentData: Partial<Agent>) => void;
  loading: boolean;
}

const AgentAuthContext = createContext<AgentAuthContextType | undefined>(undefined);

export const useAgentAuth = () => {
  const context = useContext(AgentAuthContext);
  if (context === undefined) {
    throw new Error('useAgentAuth must be used within an AgentAuthProvider');
  }
  return context;
};

interface AgentAuthProviderProps {
  children: ReactNode;
}

export const AgentAuthProvider: React.FC<AgentAuthProviderProps> = ({ children }) => {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [isAgentAuthenticated, setIsAgentAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check for existing agent data on app load
  useEffect(() => {
    const savedAgent = localStorage.getItem('seahome_agent');
    const token = localStorage.getItem('seahome_agent_token');
    
    if (savedAgent && token) {
      try {
        const agentData = JSON.parse(savedAgent);
        
        // Set agent data immediately for better UX
        setAgent(agentData);
        setIsAgentAuthenticated(true);
        setLoading(false);
        
        // Validate token in the background
        fetch(`${API_BASE_URL}/agent/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }).then(response => {
          if (!response.ok) {
            // Silently handle 401 errors as they're expected when no agent is logged in
            if (response.status !== 401) {
              console.log('Agent token validation failed, but keeping agent data for now');
            }
          }
        }).catch(error => {
          // Only log non-401 errors
          if (error.message && !error.message.includes('401')) {
            console.error('Error validating agent token:', error);
          }
        });
      } catch (error) {
        console.error('Error parsing saved agent data:', error);
        localStorage.removeItem('seahome_agent');
        localStorage.removeItem('seahome_agent_token');
        setAgent(null);
        setIsAgentAuthenticated(false);
        setLoading(false);
      }
    } else {
      setAgent(null);
      setIsAgentAuthenticated(false);
      setLoading(false);
    }
  }, []);

  const agentLogin = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/agent/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store the JWT token
        localStorage.setItem('seahome_agent_token', data.token);
        
        // Fetch agent details
        const agentResponse = await fetch(`${API_BASE_URL}/agent/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${data.token}`,
            'Content-Type': 'application/json',
          },
        });

        if (agentResponse.ok) {
          const agentData = await agentResponse.json();
          console.log('Agent data received:', agentData);
          
          const agent: Agent = {
            id: agentData._id,
            name: agentData.name,
            email: agentData.email,
            role: 'agent',
            avatar: agentData.name?.charAt(0).toUpperCase(),
            agentId: agentData.agentId,
            phone: agentData.phone,
            isVerified: agentData.isVerified,
          };
          
          console.log('Setting agent state:', agent);
          setAgent(agent);
          setIsAgentAuthenticated(true);
          localStorage.setItem('seahome_agent', JSON.stringify(agent));
          console.log('Agent authentication successful');
          
          // Force a re-render by updating loading state
          setLoading(false);
          return { success: true };
        }
      }
      
      return { success: false, message: data.message || 'Agent login failed' };
    } catch (error) {
      console.error('Agent login error:', error);
      return { success: false, message: 'Network error occurred' };
    } finally {
      setLoading(false);
    }
  };

  const agentLogout = () => {
    setAgent(null);
    setIsAgentAuthenticated(false);
    localStorage.removeItem('seahome_agent');
    localStorage.removeItem('seahome_agent_token');
    
    // Redirect to homepage after logout
    window.location.href = '/';
  };

  const agentSignup = async (agentData: AgentSignupData): Promise<{ success: boolean; message?: string }> => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/agent/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: agentData.email,
          password: agentData.password,
          name: agentData.name,
          phone: agentData.phone,
          role: 'agent',
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Automatically log in the agent after successful registration
        const loginResult = await agentLogin(agentData.email, agentData.password);
        return loginResult;
      }
      
      return { success: false, message: data.message || 'Agent registration failed' };
    } catch (error) {
      console.error('Agent signup error:', error);
      return { success: false, message: 'Network error occurred' };
    } finally {
      setLoading(false);
    }
  };

  const updateAgent = (agentData: Partial<Agent>) => {
    if (agent) {
      const updatedAgent = { ...agent, ...agentData };
      setAgent(updatedAgent);
      localStorage.setItem('seahome_agent', JSON.stringify(updatedAgent));
    }
  };

  const value = {
    agent,
    isAgentAuthenticated,
    agentLogin,
    agentLogout,
    agentSignup,
    updateAgent,
    loading,
  };

  return (
    <AgentAuthContext.Provider value={value}>
      {children}
    </AgentAuthContext.Provider>
  );
}; 