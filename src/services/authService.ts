import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export const authService = {
  async logout(accessToken: string) {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.message || 'Logout failed');
    }
    return response.json();
  },

  async refresh(refreshToken: string) {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Token refresh failed');
    }
    return data;
  },
  // Request password reset
  async forgotPassword(email: string) {
    try {
      // Add timestamp to ensure fresh request (prevents caching)
      const timestamp = Date.now();
      
      // Add timestamp to query string instead of headers to avoid CORS issues
      const response = await axios.post(`${API_BASE_URL}/auth/forgot-password`, { 
        email,
        // Add timestamp to ensure backend generates fresh token
        _timestamp: timestamp 
      });
      
      // Backend should generate a new token each time - log if token is returned
      if (response.data.token) {
      } else {
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Error requesting password reset:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send reset email';
      console.error('❌ Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw new Error(errorMessage);
    }
  },

  // Reset password with token
  async resetPassword(token: string, newPassword: string) {
    try {
      // Validate token and password before making request
      if (!token || token.trim().length === 0) {
        throw new Error('Reset token is required');
      }
      if (!newPassword || newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      const response = await axios.post(`${API_BASE_URL}/auth/reset-password`, { 
        token: token.trim(), 
        newPassword 
      });
      return response.data;
    } catch (error: any) {
      // Preserve the error object for better error handling in components
      const errorMessage = error.response?.data?.message || error.message || 'Failed to reset password';
      const errorWithResponse = new Error(errorMessage);
      (errorWithResponse as any).response = error.response; // Preserve response for status code checking
      throw errorWithResponse;
    }
  },

  // Login user
  async login(email: string, password: string) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  // Register user
  async register(userData: any) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  }
}; 