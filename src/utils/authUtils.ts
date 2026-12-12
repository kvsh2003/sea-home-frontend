// Utility functions for authentication management
import { API_BASE_URL } from '../config/api';

const decodeJwtPayload = (token: string): any | null => {
  try {
    const parts = String(token || '').split('.');
    if (parts.length < 2) return null;
    let payload = parts[1];
    // base64url -> base64
    payload = payload.replace(/-/g, '+').replace(/_/g, '/');
    // add padding
    while (payload.length % 4) payload += '=';
    const json = atob(payload);
    return JSON.parse(json);
  } catch {
    return null;
  }
};

/**
 * Returns true if token has an exp claim and it is already expired (with optional skew).
 * If token is malformed or lacks exp, returns false (can't determine).
 */
export const isJwtExpired = (token: string, skewSeconds: number = 30): boolean => {
  const payload = decodeJwtPayload(token);
  const exp = payload?.exp;
  if (typeof exp !== 'number') return false;
  const now = Math.floor(Date.now() / 1000);
  return exp <= now + Math.max(0, skewSeconds);
};

export const clearAllAuthData = () => {
  console.log('🧹 AuthUtils - Clearing all authentication data from localStorage');
  
  // Clear all possible authentication keys
  const authKeys = [
    'seahome_token',
    'seahome_refresh_token',
    'seahome_user', 
    'seahome_user_id',
    'seahome_agent',
    'seahome_agent_token',
    'seahome_furniture_vendor',
    'seahome_furniture_vendor_token'
  ];
  
  authKeys.forEach(key => {
    if (localStorage.getItem(key)) {
      localStorage.removeItem(key);
      console.log(`🧹 Removed ${key} from localStorage`);
    }
  });
  
  console.log('🧹 AuthUtils - All authentication data cleared');
};

export const checkBackendAvailability = async (): Promise<boolean> => {
  try {
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.log('🔍 AuthUtils - Backend not available:', error);
    return false;
  }
};

export const validateTokenWithBackend = async (token: string): Promise<boolean> => {
  try {
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    // The backend validates JWTs through its authenticated profile endpoint.
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.log('🔍 AuthUtils - Token validation failed:', error);
    return false;
  }
};
