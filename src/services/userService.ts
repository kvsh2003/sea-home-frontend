import { getAuthToken } from '../config/environment';
import { API_BASE_URL } from '../config/api';
import { clearAllAuthData } from '../utils/authUtils';

class UserService {
  private getAuthHeaders(): Record<string, string> {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Get user profile
  async getUserProfile() {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(userData: any) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error('Failed to update user profile');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Admin: Update user role
  async updateUserRole(userId: string, role: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/admin/update-user-role/${userId}`, {
        method: 'PUT',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update user role');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }

  // Admin: Permanently delete user
  async permanentlyDeleteUser(userId: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/admin/permanently-delete-user/${userId}`, {
        method: 'DELETE',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to permanently delete user');
      }

      return await response.json();
    } catch (error) {
      console.error('Error permanently deleting user:', error);
      throw error;
    }
  }

  // Get all users (admin only)
  async getAllUsers() {
    try {
      const token = getAuthToken();
      if (!token) {
        console.error('❌ No authentication token found');
        throw new Error('Authentication token not found');
      }

      console.log('🔑 Token exists, making request to:', `${API_BASE_URL}/users`);
      const headers: Record<string, string> = {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      };
      console.log('📤 Request headers:', { 
        hasAuth: !!headers['Authorization'],
        authPreview: headers['Authorization'] ? `${headers['Authorization'].substring(0, 20)}...` : 'none'
      });

      const response = await fetch(`${API_BASE_URL}/users`, {
        headers,
      });

      console.log('📥 Response status:', response.status, response.statusText);

      if (!response.ok) {
        // Handle 401 Unauthorized specifically
        if (response.status === 401) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || 'Authentication failed. Please log in again.';
          console.error('401 Unauthorized - Token may be expired or invalid');
          // Ensure UI recovers from stale local auth
          clearAllAuthData();
          throw new Error(errorMessage);
        }
        
        // Handle 403 Forbidden (not admin)
        if (response.status === 403) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || 'You do not have permission to access this resource. Admin access required.';
          console.error('403 Forbidden - Admin access required');
          throw new Error(errorMessage);
        }
        
        // Handle other errors
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || `Failed to fetch users (Status: ${response.status})`;
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error: any) {
      console.error('Error fetching users:', error);
      // Re-throw with a more user-friendly message if it's not already set
      if (error.message && !error.message.includes('Authentication') && !error.message.includes('permission')) {
        throw new Error(`Failed to load users: ${error.message}`);
      }
      throw error;
    }
  }

  // Get agents
  async getAgents() {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/agents`, {
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch agents');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching agents:', error);
      throw error;
    }
  }

  // Create agent
  async createAgent(agentData: any) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/agents`, {
        method: 'POST',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(agentData),
      });

      if (!response.ok) {
        throw new Error('Failed to create agent');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating agent:', error);
      throw error;
    }
  }

  // Update agent
  async updateAgent(agentId: string, agentData: any) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/agents/${agentId}`, {
        method: 'PUT',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(agentData),
      });

      if (!response.ok) {
        throw new Error('Failed to update agent');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating agent:', error);
      throw error;
    }
  }

  // Delete agent
  async deleteAgent(agentId: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/agents/${agentId}`, {
        method: 'DELETE',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete agent');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting agent:', error);
      throw error;
    }
  }

  // Change user role
  async changeUserRole(userId: string, newRole: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (!response.ok) {
        throw new Error('Failed to change user role');
      }

      return await response.json();
    } catch (error) {
      console.error('Error changing user role:', error);
      throw error;
    }
  }

  // Delete user
  async deleteUser(userId: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete user');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // Change admin password
  async changeAdminPassword(currentPassword: string, newPassword: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/change-password`, {
        method: 'POST',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!response.ok) {
        throw new Error('Failed to change password');
      }

      return await response.json();
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  // Create Seahome email
  async createSeahomeEmail(userId: string, localPart?: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      // Use the correct endpoint that matches the backend route
      const response = await fetch(`${API_BASE_URL}/users/${userId}/generate-seahome-credentials`, {
        method: 'POST',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        // Backend auto-generates the email, so we don't need to send localPart
        // But we'll keep it in the function signature for backward compatibility
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to create Seahome email' }));
        throw new Error(errorData.message || 'Failed to create Seahome email');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Error creating Seahome email:', error);
      throw error;
    }
  }

  // Update user
  async updateUser(userId: string, userData: any) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update user');
      }

      const result = await response.json();
      return { success: true, ...result };
    } catch (error: any) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Verify user (admin only)
  // Note: This uses the updateUserRole endpoint which auto-verifies users
  // We need to get the user's current role first, then update it to the same role
  async verifyUser(userId: string, currentRole?: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      // If currentRole is not provided, we need to fetch the user first
      let userRole = currentRole;
      if (!userRole) {
        try {
          const usersResponse = await this.getAllUsers();
          const user = usersResponse.data?.find((u: any) => u._id === userId || u.id === userId);
          if (!user) {
            throw new Error('User not found');
          }
          userRole = user.role;
        } catch (error) {
          console.error('Error fetching user for verification:', error);
          throw new Error('Failed to fetch user information');
        }
      }

      // Use updateUserRole endpoint - it auto-verifies users when role is updated
      // We update to the same role, which will trigger verification
      const response = await fetch(`${API_BASE_URL}/admin/update-user-role/${userId}`, {
        method: 'PUT',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: userRole }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || `Failed to verify user (Status: ${response.status})`;
        throw new Error(errorMessage);
      }

      const result = await response.json();
      return { success: true, ...result };
    } catch (error: any) {
      console.error('Error verifying user:', error);
      throw error;
    }
  }

  // Admin: Create new user
  async createUser(userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
    phone?: string;
    visaType?: string;
    isVerified?: boolean;
  }) {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          password: userData.password,
          role: userData.role || 'user',
          phone: userData.phone,
          visaType: userData.visaType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to create user');
      }

      const result = await response.json();
      
      // If admin wants to auto-verify, update the user
      if (userData.isVerified && result.data?.userId) {
        try {
          await this.verifyUser(result.data.userId);
        } catch (verifyError) {
          console.warn('Failed to auto-verify user:', verifyError);
        }
      }

      return result;
    } catch (error: any) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Check if user exists by ID (for agent validation)
  async checkUserExists(userId: string) {
    try {
      const token = getAuthToken();
      if (!token) {
        console.log('❌ No auth token found');
        return { exists: false, error: 'No authentication token' };
      }

      console.log('🔍 Checking if user exists:', userId);
      
      // Since there's no GET /users/:id endpoint, we'll use the admin endpoint
      // Try admin endpoint first: /admin/users/:id or use getAllUsers and filter
      // For now, let's use getAllUsers and filter by ID
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
      });

      console.log('📡 User check response status:', response.status);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          console.log('⚠️ Unauthorized to check users - agent may not have admin access');
          // Don't show error if it's a permission issue - let the user proceed
          // Return a special flag to indicate we couldn't verify
          return { exists: null, error: 'unauthorized' };
        }
        const errorText = await response.text();
        console.log('❌ User check failed with status:', response.status, 'Response:', errorText);
        return { exists: false };
      }

      const data = await response.json();
      console.log('📦 User check response data:', data);
      console.log('📦 Response data type:', typeof data, 'Is array:', Array.isArray(data));
      
      // Handle response format: { success: true, data: users[] } or { data: users[] }
      let users = [];
      if (data && data.success === true && Array.isArray(data.data)) {
        users = data.data;
        console.log('✅ Found users array in data.data, count:', users.length);
      } else if (data && Array.isArray(data.data)) {
        users = data.data;
        console.log('✅ Found users array in data.data (no success field), count:', users.length);
      } else if (Array.isArray(data)) {
        users = data;
        console.log('✅ Response is direct array, count:', users.length);
      } else {
        console.log('⚠️ Unexpected response format:', data);
      }
      
      console.log('🔍 Searching for user ID:', userId);
      console.log('🔍 Users list length:', users.length);
      
      // Find user by ID (check both _id and id fields, handle string/number comparisons)
      const foundUser = users.find((user: any) => {
        const userIdStr = String(userId).trim();
        const user_id = user._id ? String(user._id).trim() : null;
        const user_id2 = user.id ? String(user.id).trim() : null;
        
        const match1 = user_id && user_id === userIdStr;
        const match2 = user_id2 && user_id2 === userIdStr;
        
        if (match1 || match2) {
          console.log('✅ Found matching user:', { 
            _id: user._id, 
            id: user.id, 
            name: user.name,
            match1, 
            match2 
          });
          return true;
        }
        return false;
      });
      
      if (foundUser) {
        console.log('✅ User exists:', foundUser._id || foundUser.id, 'Name:', foundUser.name);
        return { exists: true, user: foundUser };
      }
      
      console.log('❌ User not found in users list. Searched ID:', userId);
      console.log('📋 Sample user IDs from list:', users.slice(0, 3).map((u: any) => u._id || u.id));
      return { exists: false };
    } catch (error: any) {
      console.error('❌ Error checking user:', error);
      console.error('❌ Error details:', error.message, error.stack);
      return { exists: false };
    }
  }
}

export default new UserService(); 