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

  // Get all property requests relevant to the authenticated agent
  async getAllPropertyRequests() {
    try {
      const url = `${API_BASE_URL}/agent/property-requests`;
      console.log('📡 Agent fetching scoped property requests from:', url);
      const headers = this.getAuthHeaders();
      const response = await axios.get(url, { headers });
      console.log('✅ Agent scoped property requests response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Agent error fetching scoped property requests:', error);
      if (error.response?.status === 401) {
        return {
          success: false,
          message: 'Your session has expired. Please log in again.',
          requiresReauth: true
        };
      }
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

  // Create property request for a customer (agent-submitted)
  async createPropertyRequest(requestData: any) {
    try {
      // Use homepage-property-requests endpoint which accepts agent-submitted requests via customerUserId
      const response = await axios.post(`${API_BASE_URL}/homepage-property-requests`, requestData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error creating property request for agent:', error);
      throw error;
    }
  }

  // Delete property request from agent dashboard (supports regular + homepage)
  async deletePropertyRequest(requestId: string) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/agent/property-requests/${requestId}`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('Error deleting property request for agent:', error);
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
