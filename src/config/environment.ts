// Environment Configuration - Centralized settings for the entire application
const __warnedOnce = new Set<string>();
const warnOnce = (key: string, ...args: any[]) => {
  if (__warnedOnce.has(key)) return;
  __warnedOnce.add(key);
  // eslint-disable-next-line no-console
  console.warn(...args);
};

export const ENV_CONFIG = {
  // API Configuration
  API: {
    get BASE_URL() {
      if (process.env.REACT_APP_API_URL) {
        const candidate = process.env.REACT_APP_API_URL;
        // When running frontend on localhost, prefer local backend unless explicitly allowed.
        if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
          const allowRemote = process.env.REACT_APP_ALLOW_REMOTE_API_ON_LOCALHOST === 'true';
          if (!allowRemote) {
            try {
              const host = new URL(candidate).hostname;
              if (host && host !== 'localhost' && host !== '127.0.0.1') {
                // Intentionally ignore remote API URL on localhost unless explicitly allowed.
              } else {
                return candidate;
              }
            } catch {
              // If it's not a valid URL, still use it as-is
              return candidate;
            }
          } else {
            return candidate;
          }
        } else {
          return candidate;
        }
      }
      
      // Runtime environment detection
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        console.log('🔍 Environment Detection:', { hostname, protocol: window.location.protocol });
        
        if (hostname === 'localhost') {
          return 'http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net/api';
        }
        
        // Production custom domain(s)
        if (hostname === 'seahomenet.com' || hostname === 'www.seahomenet.com') {
          return 'https://seahome-net-backend-bmfxgagvbrhbf8eb.japanwest-01.azurewebsites.net/api';
        }

        // Azure Static Web App
        if (hostname.includes('azurestaticapps.net')) {
          return 'https://seahome-net-backend-bmfxgagvbrhbf8eb.japanwest-01.azurewebsites.net/api';
        }
      }
      
      // Default to localhost for development
      return 'http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net/api';
    },
    get SOCKET_URL() {
      if (process.env.REACT_APP_SOCKET_URL) {
        return process.env.REACT_APP_SOCKET_URL;
      }
      
      // Runtime environment detection
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        
        if (hostname === 'localhost') {
          return 'ws://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net';
        }
        
        // Production custom domain(s)
        if (hostname === 'seahomenet.com' || hostname === 'www.seahomenet.com') {
          return 'wss://seahome-net-backend-bmfxgagvbrhbf8eb.japanwest-01.azurewebsites.net';
        }

        // Azure Static Web App - use wss for secure WebSocket
        if (hostname.includes('azurestaticapps.net')) {
          return 'wss://seahome-net-backend-bmfxgagvbrhbf8eb.japanwest-01.azurewebsites.net';
        }
      }
      
      // Default to localhost for development
      return 'ws://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net';
    },
    get UPLOAD_URL() {
      // If an explicit upload URL is provided, use it unless it's pointing to the
      // same host as the frontend (common misconfig that breaks image loading in prod).
      if (process.env.REACT_APP_UPLOAD_URL) {
        const candidate = process.env.REACT_APP_UPLOAD_URL;
        if (typeof window !== 'undefined') {
          try {
            const url = new URL(candidate);
            const candidateHost = String(url.hostname || '').toLowerCase();
            const frontendHost = String(window.location.hostname || '').toLowerCase();

            // Never allow localhost/loopback upload URLs when running on a real domain (HTTPS).
            // This causes Mixed Content + "loopback address space" blocks in browsers.
            if (
              frontendHost !== 'localhost' &&
              frontendHost !== '127.0.0.1' &&
              (candidateHost === 'localhost' || candidateHost === '127.0.0.1')
            ) {
              // Ignore and fall back to runtime detection below
            } else {
            // Compare host INCLUDING port (so https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net is allowed when frontend is localhost:3000)
            if (url.host && url.host !== window.location.host) {
              return candidate;
            }
            // If same host as frontend, ignore and fall back to runtime detection below
            warnOnce(
              'ignore_upload_url_same_host',
              '⚠️ Ignoring REACT_APP_UPLOAD_URL because it matches frontend host:',
              candidate
            );
            }
          } catch {
            // If it's not a valid URL, still use it as-is
            return candidate;
          }
        } else {
          return candidate;
        }
      }
      
      // Runtime environment detection
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        
        if (hostname === 'localhost') {
          return 'http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net';
        }
        
        // Production custom domain(s)
        if (hostname === 'seahomenet.com' || hostname === 'www.seahomenet.com') {
          return 'https://seahome-net-backend-bmfxgagvbrhbf8eb.japanwest-01.azurewebsites.net';
        }

        // Azure Static Web App
        if (hostname.includes('azurestaticapps.net')) {
          return 'https://seahome-net-backend-bmfxgagvbrhbf8eb.japanwest-01.azurewebsites.net';
        }
      }
      
      // Default to localhost for development
      return 'http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net';
    },
  },

  // Authentication Configuration
  AUTH: {
    TOKEN_KEY: process.env.REACT_APP_AUTH_TOKEN_KEY || 'seahome_token',
    USER_KEY: process.env.REACT_APP_USER_KEY || 'seahome_user',
    USER_ID_KEY: process.env.REACT_APP_USER_ID_KEY || 'seahome_user_id',
  },

  // Business Configuration
  BUSINESS: {
    CURRENCY: process.env.REACT_APP_CURRENCY || 'JPY',
    CURRENCY_SYMBOL: process.env.REACT_APP_CURRENCY_SYMBOL || '¥',
    DEFAULT_LANGUAGE: process.env.REACT_APP_DEFAULT_LANGUAGE || 'en',
    TIMEZONE: process.env.REACT_APP_TIMEZONE || 'Asia/Tokyo',
  },

  // Application Configuration
  APP: {
    NAME: process.env.REACT_APP_NAME || 'SeaHome',
    VERSION: process.env.REACT_APP_VERSION || '1.0.0',
    ENVIRONMENT: process.env.NODE_ENV || 'development',
  },

  // Feature Flags
  FEATURES: {
    ENABLE_CHAT: process.env.REACT_APP_ENABLE_CHAT !== 'false',
    ENABLE_NOTIFICATIONS: process.env.REACT_APP_ENABLE_NOTIFICATIONS !== 'false',
    ENABLE_ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS !== 'false',
  },

  // Google OAuth Configuration
  GOOGLE: {
    CLIENT_ID: process.env.REACT_APP_GOOGLE_CLIENT_ID || '837807626868-d67sbml7vil6nmo0n5k4tv7v1qeb7crj.apps.googleusercontent.com',
  }
};

// Helper functions
export const getApiUrl = (endpoint: string = '') => {
  return `${ENV_CONFIG.API.BASE_URL}${endpoint}`;
};

export const getSocketUrl = () => {
  return ENV_CONFIG.API.SOCKET_URL;
};

export const getUploadUrl = (endpoint: string = '') => {
  return `${ENV_CONFIG.API.UPLOAD_URL}${endpoint}`;
};

export const getAuthToken = () => {
  return localStorage.getItem(ENV_CONFIG.AUTH.TOKEN_KEY);
};

export const setAuthToken = (token: string) => {
  localStorage.setItem(ENV_CONFIG.AUTH.TOKEN_KEY, token);
};

export const removeAuthToken = () => {
  localStorage.removeItem(ENV_CONFIG.AUTH.TOKEN_KEY);
};

export const getUserData = () => {
  const userData = localStorage.getItem(ENV_CONFIG.AUTH.USER_KEY);
  return userData ? JSON.parse(userData) : null;
};

export const setUserData = (userData: any) => {
  localStorage.setItem(ENV_CONFIG.AUTH.USER_KEY, JSON.stringify(userData));
};

export const removeUserData = () => {
  localStorage.removeItem(ENV_CONFIG.AUTH.USER_KEY);
};

// Log configuration in development
if (process.env.NODE_ENV === 'development') {
  console.log('🌍 Environment Configuration:', ENV_CONFIG);
}
