import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const CHATSPOT_API_URL = `${API_BASE_URL}/chatspot`;
const CHATSPOT_AUTH_API_URL = `${API_BASE_URL}/chatspot-auth`;
const TOKEN_KEY = 'chatspot_session_token';

export class ChatSpotSessionService {
  // Set session token
  static setSessionToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  // Get session token
  static getSessionToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  // Clear session token
  static clearSessionToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  // Validate session token with backend
  static async validateSession(): Promise<boolean> {
    try {
      const token = this.getSessionToken();
      if (!token) return false;

      const response = await axios.get(`${CHATSPOT_API_URL}/users/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data.success;
    } catch (error) {
      console.error('Session validation failed:', error);
      this.clearSessionToken();
      return false;
    }
  }

  // Create axios instance with auth header
  static createAuthInstance() {
    const token = this.getSessionToken();
    return axios.create({
      baseURL: CHATSPOT_API_URL,
      headers: {
        Authorization: token ? `Bearer ${token}` : ''
      }
    });
  }

  // Login with credentials
  static async login(credentials: { email: string; password: string }) {
    try {
      const response = await axios.post(`${CHATSPOT_AUTH_API_URL}/login`, credentials);
      const { token } = response.data.data;
      this.setSessionToken(token);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Login with main SeaHome credentials
  static async loginWithMainCredentials(credentials: { email: string; name: string }) {
    try {
      const response = await axios.post(`${CHATSPOT_AUTH_API_URL}/login-main`, credentials);
      const { token } = response.data.data;
      this.setSessionToken(token);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Register new user
  static async register(userData: { email: string; name: string; password: string }) {
    try {
      const response = await axios.post(`${CHATSPOT_AUTH_API_URL}/register`, userData);
      const { token } = response.data.data;
      this.setSessionToken(token);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Logout
  static async logout() {
    try {
      const authInstance = this.createAuthInstance();
      await authInstance.post(`${CHATSPOT_AUTH_API_URL}/logout`);
      this.clearSessionToken();
    } catch (error) {
      // Even if logout fails, clear the token locally
      this.clearSessionToken();
      throw error;
    }
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    return !!this.getSessionToken();
  }

  // Get current user profile
  static async getCurrentUser() {
    const authInstance = this.createAuthInstance();
    return await authInstance.get('/users/profile');
  }

  // Get all users
  static async getUsers() {
    const authInstance = this.createAuthInstance();
    return await authInstance.get('/users');
  }

  // Update user profile
  static async updateProfile(profileData: { name?: string; status?: string }) {
    const authInstance = this.createAuthInstance();
    return await authInstance.put('/users/profile', profileData);
  }

  // Update user status
  static async updateStatus(status: string) {
    const authInstance = this.createAuthInstance();
    return await authInstance.put('/users/status', { status });
  }
} 