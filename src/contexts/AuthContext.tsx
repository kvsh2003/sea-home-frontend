import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getAuthToken, setAuthToken, removeAuthToken, getUserData, setUserData, removeUserData } from '../config/environment';
import { API_BASE_URL } from '../config/api';
import { clearAllAuthData, checkBackendAvailability, validateTokenWithBackend } from '../utils/authUtils';

interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'company' | 'agent' | 'furniture_vendor';
  avatar?: string;
  seahomeEmail?: string;
  seahomeId?: string;
  phone?: string;
  isVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; user?: User }>;
  logout: () => void;
  signup: (userData: User & { password: string }) => Promise<{ success: boolean; message?: string }>;
  updateUser: (userData: Partial<User>) => void;
  loading: boolean;
  clearAuthData: () => void;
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

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        setAuthToken(data.token);
        setUserData(data.user);
        setUser(data.user);
        setIsAuthenticated(true);
        return { success: true, user: data.user };
      } else {
        return { 
          success: false, 
          message: data.message,
          code: data.code,
          email: data.email
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    removeAuthToken();
    removeUserData();
    setUser(null);
    setIsAuthenticated(false);
  };

  const clearAuthData = () => {
    console.log('🧹 AuthContext - Clearing all authentication data');
    clearAllAuthData();
    setUser(null);
    setIsAuthenticated(false);
    setLoading(false);
  };

  useEffect(() => {
    const validateAuth = async () => {
      const token = getAuthToken();
      const userData = getUserData();
      
      console.log('🔍 AuthContext - Checking authentication state:');
      console.log('  - Token exists:', !!token);
      console.log('  - User data exists:', !!userData);
      console.log('  - Token value:', token ? 'EXISTS' : 'NULL');
      console.log('  - User data:', userData);
      
      if (token && userData) {
        console.log('✅ AuthContext - Found authentication data, setting authenticated state');
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        console.log('❌ AuthContext - No valid authentication data found');
        setUser(null);
        setIsAuthenticated(false);
      }
      
      // Always set loading to false after checking authentication
      setLoading(false);
    };
    
    validateAuth();
  }, []);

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
        // Do not auto-login — require email verification (OTP)
        return { success: true };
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
      setUserData(updatedUser); // Update centralized storage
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
    clearAuthData,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 