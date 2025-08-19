import axios from 'axios';
import { API_BASE_URL } from '../config/api';

class UserService {
  // Get all users (admin only)
  async getUsers() {
    try {
      console.log('📋 Fetching users');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ Users fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      throw error;
    }
  }

  // Create Seahome email for a user (admin only)
  async createSeahomeEmail(userId: string, localPart: string) {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      const response = await axios.post(
        `${API_BASE_URL}/admin/users/${userId}/seahome-email`,
        { localPart },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Error creating Seahome email:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create Seahome email'
      };
    }
  }

  // Update admin profile
  async updateAdminProfile(profile: Partial<{ name: string; phone: string }>) {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      const response = await axios.put(
        `${API_BASE_URL}/admin/profile`,
        profile,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Error updating admin profile:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile'
      };
    }
  }

  // Change admin password
  async changeAdminPassword(currentPassword: string, newPassword: string) {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      const response = await axios.post(
        `${API_BASE_URL}/admin/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Error changing admin password:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to change password'
      };
    }
  }

  // Get user profile
  async getUserProfile() {
    try {
      console.log('📋 Fetching user profile');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/users/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ User profile fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching user profile:', error);
      throw error;
    }
  }

  // Update user (admin only)
  async updateUser(userId: string, userData: any) {
    try {
      console.log('✏️ Updating user:', userId, userData);
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.put(`${API_BASE_URL}/users/${userId}`, userData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('✅ User updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error updating user:', error);
      throw error;
    }
  }

  // Soft delete user (admin only)
  async deleteUser(userId: string) {
    try {
      console.log('🗑️ Deleting user:', userId);
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.delete(`${API_BASE_URL}/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ User deleted successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error deleting user:', error);
      throw error;
    }
  }

  // Verify user (admin only)
  async verifyUser(userId: string) {
    try {
      console.log('✅ Verifying user:', userId);
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.put(`${API_BASE_URL}/users/${userId}/verify`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ User verified successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error verifying user:', error);
      throw error;
    }
  }

  // Get all agents and companies
  async getAgents() {
    try {
      console.log('👥 Fetching agents');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/users/agents`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ Agents fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching agents:', error);
      throw error;
    }
  }
}

export default new UserService(); 