import { ENV_CONFIG, getApiUrl, getSocketUrl, getUploadUrl } from './environment';

// API Configuration for both local and Azure environments
export const API_CONFIG = {
  // Local development URL
  LOCAL_URL: 'http://localhost:5000/api',
  
  // Azure backend URL (for production)
  AZURE_URL: 'https://sh-net-backend-czcgbqg3daevhwff.japanwest-01.azurewebsites.net/api',
  
  // Determine which URL to use based on environment
  getApiUrl: () => {
    // Use the centralized environment configuration
    return ENV_CONFIG.API.BASE_URL;
  }
};

// Export the current API URL (maintains backward compatibility)
export const API_BASE_URL = API_CONFIG.getApiUrl();

// Export helper functions for easy access
export { getApiUrl, getSocketUrl, getUploadUrl };

// Log configuration with runtime detection
console.log('🌐 API Configuration:', {
  NODE_ENV: process.env.NODE_ENV,
  REACT_APP_API_URL: process.env.REACT_APP_API_URL,
  Current_API_URL: API_BASE_URL,
  Hostname: typeof window !== 'undefined' ? window.location.hostname : 'server-side',
  Environment: process.env.NODE_ENV === 'production' ? 'Production (Azure)' : 'Development (Local)'
});
