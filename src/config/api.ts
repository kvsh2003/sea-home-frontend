import { ENV_CONFIG, getApiUrl, getSocketUrl, getUploadUrl } from './environment';

// API Configuration
export const API_CONFIG = {
  // Configured via .env (REACT_APP_API_URL)
  LOCAL_URL: process.env.REACT_APP_API_URL || '',
  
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
