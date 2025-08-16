// API Configuration for both local and Azure environments
export const API_CONFIG = {
  // Local development URL
  LOCAL_URL: 'http://localhost:5000/api',
  
  // Azure backend URL (for production)
  AZURE_URL: 'https://sh-net-backend-czcgbqg3daevhwff.japanwest-01.azurewebsites.net/api',
  
  // Determine which URL to use based on environment
  getApiUrl: () => {
    // If REACT_APP_API_URL is explicitly set, use it (highest priority)
    if (process.env.REACT_APP_API_URL) {
      return process.env.REACT_APP_API_URL;
    }
    
    // If we're in production (Azure Static Web Apps), use Azure backend
    if (process.env.NODE_ENV === 'production') {
      return API_CONFIG.AZURE_URL;
    }
    
    // Default to localhost for development
    return API_CONFIG.LOCAL_URL;
  }
};

// Export the current API URL
export const API_BASE_URL = API_CONFIG.getApiUrl();

console.log('🌐 API Configuration:', {
  NODE_ENV: process.env.NODE_ENV,
  REACT_APP_API_URL: process.env.REACT_APP_API_URL,
  Current_API_URL: API_BASE_URL,
  Environment: process.env.NODE_ENV === 'production' ? 'Production (Azure)' : 'Development (Local)'
});
