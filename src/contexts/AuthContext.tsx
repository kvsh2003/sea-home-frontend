import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL } from '../config/api';

interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'company' | 'agent';
  avatar?: string;
  seahomeEmail?: string;
  seahomeId?: string;
  phone?: string;
  isVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  signup: (userData: User & { password: string }) => Promise<{ success: boolean; message?: string }>;
  updateUser: (userData: Partial<User>) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // Start with loading true

  // Check for existing user data on app load
  useEffect(() => {
    console.log('🔍 AuthContext - Checking for existing user data...');
    const savedUser = localStorage.getItem('seahome_user');
    const token = localStorage.getItem('seahome_token');
    
    console.log('🔍 AuthContext - localStorage check:');
    console.log('  - savedUser:', savedUser ? 'EXISTS' : 'NOT FOUND');
    console.log('  - token:', token ? 'EXISTS' : 'NOT FOUND');
    
    if (savedUser && token) {
      try {
        const userData = JSON.parse(savedUser);
        console.log('✅ AuthContext - Found saved user data:', userData);
        
        // Set user data immediately for better UX
        setUser(userData);
        setIsAuthenticated(true);
        setLoading(false);
        
        // Validate token in the background (but don't clear data immediately)
        fetch(`${API_BASE_URL}/users/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }).then(response => {
          if (!response.ok) {
            // Don't clear data immediately, let the API calls handle it
          }
        }).catch(error => {
          console.error('Error validating token:', error);
          // Don't clear data on network errors
        });
      } catch (error) {
        console.error('❌ AuthContext - Error parsing saved user data:', error);
        localStorage.removeItem('seahome_user');
        localStorage.removeItem('seahome_token');
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
      }
    } else {
      console.log('❌ AuthContext - No saved user data found, setting unauthenticated state');
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  }, []);

  

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store the JWT token
        localStorage.setItem('seahome_token', data.token);
        
        // Use the user data directly from login response instead of fetching profile
        if (data.user) {
          const user: User = {
            id: data.user._id || data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            avatar: data.user.name?.charAt(0).toUpperCase(),
            seahomeEmail: data.user.seahomeEmail,
            seahomeId: data.user.seahomeId,
          };
          
          setUser(user);
          setIsAuthenticated(true);
          localStorage.setItem('seahome_user', JSON.stringify(user));
          
          // Force a page reload to ensure all components update
          setTimeout(() => {
            window.location.reload();
          }, 100);
          
          return { success: true };
        } else {
          // Fallback: try to fetch user profile
          const userResponse = await fetch(`${API_BASE_URL}/users/profile`, {
            headers: {
              'Authorization': `Bearer ${data.token}`,
              'Content-Type': 'application/json',
            },
          });

          if (userResponse.ok) {
            const userData = await userResponse.json();
            
            const user: User = {
              id: userData.data._id || userData.data.id,
              name: userData.data.name,
              email: userData.data.email,
              role: userData.data.role,
              avatar: userData.data.name?.charAt(0).toUpperCase(),
              seahomeEmail: userData.data.seahomeEmail,
              seahomeId: userData.data.seahomeId,
            };
            
            setUser(user);
            setIsAuthenticated(true);
            localStorage.setItem('seahome_user', JSON.stringify(user));
            
            setTimeout(() => {
              window.location.reload();
            }, 100);
            
            return { success: true };
          }
        }
      }
      
      return { success: false, message: data.message || 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error occurred' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('seahome_user');
    localStorage.removeItem('seahome_token');
    
    // Redirect to homepage after logout
    window.location.href = '/';
  };

  const signup = async (userData: User & { password: string }): Promise<{ success: boolean; message?: string }> => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          name: userData.name,
          role: userData.role || 'user',
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // For now, we'll automatically log in the user after successful registration
        // In a real app, you might want to require email verification first
        const loginResult = await login(userData.email, userData.password);
        return loginResult;
      }
      
      return { success: false, message: data.message || 'Registration failed' };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'Network error occurred' };
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('seahome_user', JSON.stringify(updatedUser));
    }
  };

  const value = {
    user,
    isAuthenticated,
    login,
    logout,
    signup,
    updateUser,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 