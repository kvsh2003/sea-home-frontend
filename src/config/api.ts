// API Configuration for both local and Azure environments
export const API_CONFIG = {
  // Use environment variable or fallback to localhost for development
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  
  // Azure backend URL (for production)
  AZURE_URL: 'https://sh-net-hugdhsfzhsawg5d3.japanwest-01.azurewebsites.net/api',
  
  // Determine which URL to use based on environment
  getApiUrl: () => {
    // If we're in production (Azure Static Web Apps), use Azure backend
    if (process.env.NODE_ENV === 'production') {
      return API_CONFIG.AZURE_URL;
    }
    
    // If REACT_APP_API_URL is set, use it
    if (process.env.REACT_APP_API_URL) {
      return process.env.REACT_APP_API_URL;
    }
    
    // Default to localhost for development
    return API_CONFIG.BASE_URL;
  }
};

// Export the current API URL
export const API_BASE_URL = API_CONFIG.getApiUrl();

console.log('🌐 API Configuration:', {
  NODE_ENV: process.env.NODE_ENV,
  REACT_APP_API_URL: process.env.REACT_APP_API_URL,
  Current_API_URL: API_BASE_URL
});
