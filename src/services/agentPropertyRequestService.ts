import axios from 'axios';
import { API_BASE_URL } from '../config/api';

class AgentPropertyRequestService {
  private getAuthHeaders() {
    // Agents use seahome_agent_token, fallback to seahome_token for compatibility
    const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
    console.log('🔑 Agent token for property requests:', token ? 'Present' : 'Missing');
    return {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    };
  }

  // Get all property requests (for agents)
  async getAllPropertyRequests() {
    try {
      console.log('📡 Agent fetching property requests from:', `${API_BASE_URL}/property-requests`);
      const headers = this.getAuthHeaders();
      console.log('📡 Agent request headers:', headers);
      
      const response = await axios.get(`${API_BASE_URL}/property-requests`, {
        headers,
      });
      
      console.log('✅ Agent property requests response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Agent error fetching property requests:', error);
      console.error('❌ Agent error response:', error.response?.data);
      console.error('❌ Agent error status:', error.response?.status);
      
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        console.log('❌ Agent authentication failed, returning error without clearing tokens');
        return {
          success: false,
          message: 'Your session has expired. Please log in again.',
          requiresReauth: true
        };
      }
      
      // Return a structured error response
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to fetch property requests',
        error: error.response?.data || error.message
      };
    }
  }

  // Get agent's assigned property requests
  async getAgentPropertyRequests() {
    try {
      const response = await axios.get(`${API_BASE_URL}/agent/property-requests`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching agent property requests:', error);
      throw error;
    }
  }

  // Get property request by ID
  async getPropertyRequestById(id: string) {
    try {
      const response = await axios.get(`${API_BASE_URL}/property-requests/${id}`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching property request:', error);
      throw error;
    }
  }

  // Update property request
  async updatePropertyRequest(id: string, data: any) {
    try {
      const response = await axios.put(`${API_BASE_URL}/property-requests/${id}`, data, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error updating property request:', error);
      throw error;
    }
  }

  // Update property request status
  async updatePropertyRequestStatus(id: string, status: string) {
    try {
      const response = await axios.put(`${API_BASE_URL}/property-requests/${id}/status`, 
        { status }, 
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error updating property request status:', error);
      throw error;
    }
  }

  // Assign agent to property request
  async assignAgentToPropertyRequest(requestId: string, agentId: string, agentName: string) {
    try {
      const response = await axios.put(`${API_BASE_URL}/property-requests/${requestId}/assign-agent`, 
        { agentId, agentName }, 
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error assigning agent to property request:', error);
      throw error;
    }
  }

  // Get property request statistics
  async getPropertyRequestStats() {
    try {
      const response = await axios.get(`${API_BASE_URL}/property-requests/stats`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching property request stats:', error);
      throw error;
    }
  }
}

export default new AgentPropertyRequestService();
