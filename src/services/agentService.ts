import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface Client {
  _id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  visaType: string;
  budget: number;
  preferredLocation: string;
  moveInDate: string;
  status: 'pending' | 'in-progress' | 'done' | 'active' | 'inactive' | 'prospect' | 'client';
  lastContact: string;
  notes: string;
  assignedAgent: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  type: 'follow-up' | 'meeting' | 'property-viewing' | 'documentation' | 'other' | 'event' | 'appointment';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  dueDate: string;
  startTime?: string;
  endTime?: string;
  clientId: string;
  clientName: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyAddress?: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
}

export interface Communication {
  _id: string;
  type: 'email' | 'phone' | 'meeting' | 'message';
  clientId: string;
  clientName: string;
  subject: string;
  message: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
}

export interface AgentStats {
  totalProperties: number;
  activeClients: number;
  pendingRequests: number;
  completedDeals: number;
  monthlyRevenue: number;
  averageResponseTime: number;
  clientSatisfaction: number;
  conversionRate: number;
}

class AgentService {
  private getAuthHeaders(): { Authorization?: string } {
    // Agents use seahome_agent_token, fallback to seahome_token for compatibility
    const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
    if (!token) {
      console.warn('⚠️ No authentication token found for agent service');
      return {};
    }
    return { Authorization: `Bearer ${token}` };
  }

  private hasToken(): boolean {
    const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
    return !!token;
  }

  private handleAuthError(error: any): { success: boolean; message: string; requiresReauth?: boolean } {
    if (error.response?.status === 401) {
      console.error('🔐 Authentication failed: Invalid or expired token');
      console.error('🔐 Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        tokenPresent: !!(localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token'))
      });
      // Clear invalid tokens
      localStorage.removeItem('seahome_agent_token');
      localStorage.removeItem('seahome_token');
      return {
        success: false,
        message: 'Your session has expired. Please log in again.',
        requiresReauth: true
      };
    }
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'An error occurred'
    };
  }

  // Get agent statistics
  async getAgentStats(): Promise<{ success: boolean; data?: AgentStats; message?: string }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/stats`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching agent stats:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch agent statistics'
      };
    }
  }

  // Get agent's clients
  async getAgentClients(): Promise<{ success: boolean; data?: Client[]; message?: string }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/clients`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      // Enhanced error logging for debugging
      console.error('❌ Error fetching agent clients:', {
        message: error.message,
        response: {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data
        },
        request: {
          url: `${API_BASE_URL}/agent/clients`,
          headers: this.getAuthHeaders()
        },
        fullError: error
      });
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch clients'
      };
    }
  }

  // Create client user account
  async createClientAccount(userData: { name: string; email: string; password: string; phone?: string; visaType?: string }): Promise<{ success: boolean; data?: any; message?: string; requiresReauth?: boolean }> {
    try {
      // Check if no token is available before making the request
      if (!this.hasToken()) {
        return {
          success: false,
          message: 'No authentication token found. Please log in again.',
          requiresReauth: true
        };
      }
      
      const headers = this.getAuthHeaders();
      console.log('📤 Creating client account:', { email: userData.email, name: userData.name });
      const response = await axios.post(`${API_BASE_URL}/agent/clients/create-account`, userData, {
        headers
      });
      console.log('✅ Client account created successfully');
      return response.data;
    } catch (error: any) {
      console.error('❌ Error creating client account:', error);
      console.error('❌ Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      
      // Handle authentication errors
      if (error.response?.status === 401 || error.message?.includes('token') || error.message?.includes('expired')) {
        return this.handleAuthError(error);
      }
      
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create client account'
      };
    }
  }

  // Add new client
  async addClient(clientData: Partial<Client>): Promise<{ success: boolean; data?: Client; message?: string }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/agent/clients`, clientData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error adding client:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add client'
      };
    }
  }

  // Update client
  async updateClient(clientId: string, clientData: Partial<Client>): Promise<{ success: boolean; data?: Client; message?: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/agent/clients/${clientId}`, clientData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating client:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update client'
      };
    }
  }

  // Remove client from agent's dashboard
  async removeClient(clientId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await axios.delete(`${API_BASE_URL}/agent/clients/remove/${clientId}`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      // Enhanced error logging
      console.error('Error removing client:', {
        clientId,
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.response?.data?.message,
        fullError: error
      });
      
      // Return specific message for 404 (client not found - likely deleted by admin)
      if (error.response?.status === 404) {
        return {
          success: false,
          message: 'Client not found - may have been deleted by admin'
        };
      }
      
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to remove client'
      };
    }
  }

  // Delete client (kept for backward compatibility)
  async deleteClient(clientId: string): Promise<{ success: boolean; message?: string }> {
    return this.removeClient(clientId);
  }

  // Update client status
  async updateClientStatus(clientId: string, status: 'pending' | 'in-progress' | 'done'): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/agent/clients/${clientId}/status`, { status }, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating client status:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update client status'
      };
    }
  }

  // Get agent's tasks
  async getAgentTasks(): Promise<{ success: boolean; data?: Task[]; message?: string }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/tasks`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching agent tasks:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch tasks',
        data: []
      };
    }
  }

  // Add new task
  async addTask(taskData: Partial<Task>): Promise<{ success: boolean; data?: Task; message?: string }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/agent/tasks`, taskData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error adding task:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add task'
      };
    }
  }

  // Update task
  async updateTask(taskId: string, taskData: Partial<Task>): Promise<{ success: boolean; data?: Task; message?: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/agent/tasks/${taskId}`, taskData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating task:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update task'
      };
    }
  }

  // Delete task
  async deleteTask(taskId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await axios.delete(`${API_BASE_URL}/agent/tasks/${taskId}`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error deleting task:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete task'
      };
    }
  }

  // Get agent's communications
  async getAgentCommunications(): Promise<{ success: boolean; data?: Communication[]; message?: string }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/communications`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching agent communications:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch communications'
      };
    }
  }

  // Send communication
  async sendCommunication(communicationData: Partial<Communication>): Promise<{ success: boolean; data?: Communication; message?: string }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/agent/communications`, communicationData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error sending communication:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send communication'
      };
    }
  }

  // Get agent's properties
  async getAgentProperties(): Promise<{ success: boolean; data?: any[]; message?: string }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/properties`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching agent properties:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch properties'
      };
    }
  }

  // Get agent's property requests
  async getAgentPropertyRequests(): Promise<{ success: boolean; data?: any[]; message?: string }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/property-requests`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching agent property requests:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch property requests'
      };
    }
  }

  // Update agent profile
  async updateAgentProfile(profileData: any): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/agent/profile`, profileData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating agent profile:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile'
      };
    }
  }

  // Get agent analytics
  async getAgentAnalytics(dateRange?: { start: string; end: string }): Promise<{ success: boolean; data?: any; message?: string }> {
    try {
      const params = dateRange ? { start: dateRange.start, end: dateRange.end } : {};
      const response = await axios.get(`${API_BASE_URL}/agent/analytics`, {
        headers: this.getAuthHeaders(),
        params
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching agent analytics:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch analytics'
      };
    }
  }
}

const agentService = new AgentService();
export default agentService; 