/// <reference types="node" />

// Environment Configuration - Centralized settings for the entire application
const PRODUCTION_API_URL =
  'https://seahomenet-backend-production.up.railway.app/api';
const PRODUCTION_SOCKET_URL =
  'wss://seahomenet-backend-production.up.railway.app';
const PRODUCTION_UPLOAD_URL =
  'https://seahomenet-backend-production.up.railway.app';

const __warnedOnce = new Set<string>();
const warnOnce = (key: string, ...args: any[]) => {
  if (__warnedOnce.has(key)) return;
  __warnedOnce.add(key);
  // eslint-disable-next-line no-console
  console.warn(...args);
};

const isLoopbackHost = (hostname: string): boolean => {
  const normalized = String(hostname || '').toLowerCase();
  return normalized === 'localhost' || normalized === '127.0.0.1';
};

const isEnvUrlSafeForCurrentHost = (candidate: string): boolean => {
  if (typeof window === 'undefined') return true;
  const frontendHost = window.location.hostname;
  try {
    const url = new URL(candidate);
    if (!isLoopbackHost(frontendHost) && isLoopbackHost(url.hostname)) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
};

const isExpectedRenderUrl = (candidate: string, expected: string): boolean => {
  if (typeof window === 'undefined' || isLoopbackHost(window.location.hostname)) return true;
  try {
    const candidateUrl = new URL(candidate);
    const expectedUrl = new URL(expected);
    const normalizePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';
    return candidateUrl.origin === expectedUrl.origin &&
      normalizePath(candidateUrl.pathname) === normalizePath(expectedUrl.pathname);
  } catch {
    return false;
  }
};

export const ENV_CONFIG = {
  // API Configuration
  API: {
    get BASE_URL() {
      if (process.env.REACT_APP_API_URL) {
        const candidate = process.env.REACT_APP_API_URL;
        if (!isEnvUrlSafeForCurrentHost(candidate)) {
          warnOnce(
            'ignore_api_url_localhost',
            '⚠️ Ignoring localhost REACT_APP_API_URL on non-localhost host:',
            candidate
          );
        } else if (!isExpectedRenderUrl(candidate, PRODUCTION_API_URL)) {
          warnOnce(
            'ignore_non_render_api_url',
            '⚠️ Ignoring REACT_APP_API_URL because production must use the configured Render backend:',
            candidate
          );
        } else if (typeof window !== 'undefined' && isLoopbackHost(window.location.hostname)) {
          const allowRemote = process.env.REACT_APP_ALLOW_REMOTE_API_ON_LOCALHOST === 'true';
          if (allowRemote) {
            return candidate;
          }
          try {
            const host = new URL(candidate).hostname;
            if (!host || isLoopbackHost(host)) {
              return candidate;
            }
          } catch {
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
        
        if (isLoopbackHost(hostname)) {
          return 'http://localhost:5001/api';
        }
        
        // Production custom domain(s)
        if (hostname === 'seahomenet.com' || hostname === 'www.seahomenet.com') {
          return PRODUCTION_API_URL;
        }
      }
      
      return PRODUCTION_API_URL;
    },
    get SOCKET_URL() {
      if (process.env.REACT_APP_SOCKET_URL) {
        const candidate = process.env.REACT_APP_SOCKET_URL;
        if (!isEnvUrlSafeForCurrentHost(candidate)) {
          warnOnce(
            'ignore_socket_url_localhost',
            '⚠️ Ignoring localhost REACT_APP_SOCKET_URL on non-localhost host:',
            candidate
          );
        } else if (!isExpectedRenderUrl(candidate, PRODUCTION_SOCKET_URL)) {
          warnOnce(
            'ignore_non_render_socket_url',
            '⚠️ Ignoring REACT_APP_SOCKET_URL because production must use the configured Render backend:',
            candidate
          );
        } else {
          return candidate;
        }
      }
      
      // Runtime environment detection
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        
        if (isLoopbackHost(hostname)) {
          return 'ws://localhost:5001';
        }
        
        // Production custom domain(s)
        if (hostname === 'seahomenet.com' || hostname === 'www.seahomenet.com') {
          return PRODUCTION_SOCKET_URL;
        }
      }
      
      return PRODUCTION_SOCKET_URL;
    },
    get UPLOAD_URL() {
      // If an explicit upload URL is provided, use it unless it's pointing to the
      // same host as the frontend (common misconfig that breaks image loading in prod).
      if (process.env.REACT_APP_UPLOAD_URL) {
        const candidate = process.env.REACT_APP_UPLOAD_URL;
        if (typeof window !== 'undefined') {
          try {
            const url = new URL(candidate);
            if (!isEnvUrlSafeForCurrentHost(candidate)) {
              // Ignore and fall back to runtime detection below
            } else if (!isExpectedRenderUrl(candidate, PRODUCTION_UPLOAD_URL)) {
              warnOnce(
                'ignore_non_render_upload_url',
                '⚠️ Ignoring REACT_APP_UPLOAD_URL because production must use the configured Render backend:',
                candidate
              );
            } else if (url.host && url.host !== window.location.host) {
              return candidate;
            } else {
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
        
        if (isLoopbackHost(hostname)) {
          return 'http://localhost:5001';
        }
        
        // Production custom domain(s)
        if (hostname === 'seahomenet.com' || hostname === 'www.seahomenet.com') {
          return PRODUCTION_UPLOAD_URL;
        }
      }
      
      return PRODUCTION_UPLOAD_URL;
    },
  },

  // Authentication Configuration
  AUTH: {
    TOKEN_KEY: process.env.REACT_APP_AUTH_TOKEN_KEY || 'seahome_token',
    REFRESH_TOKEN_KEY: process.env.REACT_APP_REFRESH_TOKEN_KEY || 'seahome_refresh_token',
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

export const getRefreshToken = () => {
  return localStorage.getItem(ENV_CONFIG.AUTH.REFRESH_TOKEN_KEY);
};

export const setRefreshToken = (token: string) => {
  localStorage.setItem(ENV_CONFIG.AUTH.REFRESH_TOKEN_KEY, token);
};

export const removeRefreshToken = () => {
  localStorage.removeItem(ENV_CONFIG.AUTH.REFRESH_TOKEN_KEY);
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
