// Utility functions for authentication management

export const clearAllAuthData = () => {
  console.log('🧹 AuthUtils - Clearing all authentication data from localStorage');
  
  // Clear all possible authentication keys
  const authKeys = [
    'seahome_token',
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
    
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/health`, {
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
    
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/validate`, {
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
