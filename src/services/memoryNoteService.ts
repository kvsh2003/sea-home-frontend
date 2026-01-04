import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface MemoryNote {
  _id?: string;
  id?: string;
  agentId: string;
  title: string;
  content: string;
  date: string;
  time?: string; // Time in HH:mm format
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

class MemoryNoteService {
  private getAuthHeaders() {
    // Check all possible token locations - agents can login through different systems
    const agentToken = localStorage.getItem('seahome_agent_token');
    const regularToken = localStorage.getItem('seahome_token');
    const userToken = localStorage.getItem('seahome_user_token');
    
    // Prefer agent token, but fall back to regular token if agent token doesn't exist
    const token = agentToken || regularToken || userToken;
    
    if (!token) {
      console.warn('⚠️ No authentication token found for memory note service');
      return {
        'Content-Type': 'application/json'
      };
    }
    
    console.log('🔑 Memory Note Service - Token found:', {
      hasAgentToken: !!agentToken,
      hasRegularToken: !!regularToken,
      hasUserToken: !!userToken,
      usingToken: agentToken ? 'agent' : regularToken ? 'regular' : 'user',
      tokenLength: token.length
    });
    
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // Get all memory notes
  async getMemoryNotes(date?: string, startDate?: string, endDate?: string): Promise<{ success: boolean; data?: MemoryNote[]; message?: string }> {
    try {
      const params: any = {};
      if (date) params.date = date;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await axios.get(`${API_BASE_URL}/memory-notes`, {
        params,
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching memory notes:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch memory notes',
        data: []
      };
    }
  }

  // Create a new memory note
  async createMemoryNote(noteData: Partial<MemoryNote>): Promise<{ success: boolean; data?: MemoryNote; message?: string }> {
    try {
      const headers = this.getAuthHeaders();
      const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token') || localStorage.getItem('seahome_user_token');
      
      console.log('📝 Creating memory note:', {
        hasToken: !!token,
        tokenLength: token?.length,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'none',
        headers: headers
      });
      
      const response = await axios.post(`${API_BASE_URL}/memory-notes`, noteData, {
        headers: headers
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Error creating memory note:', error);
      console.error('❌ Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      
      // If token is invalid/expired, provide helpful error message
      if (error.response?.status === 401) {
        const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token') || localStorage.getItem('seahome_user_token');
        if (token) {
          console.warn('⚠️ Token exists but is invalid/expired. User may need to log in again.');
          return {
            success: false,
            message: 'Your session has expired. Please log out and log back in to continue.'
          };
        } else {
          return {
            success: false,
            message: 'You are not logged in. Please log in to create memory notes.'
          };
        }
      }
      
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create memory note'
      };
    }
  }

  // Update a memory note
  async updateMemoryNote(id: string, noteData: Partial<MemoryNote>): Promise<{ success: boolean; data?: MemoryNote; message?: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/memory-notes/${id}`, noteData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating memory note:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update memory note'
      };
    }
  }

  // Delete a memory note
  async deleteMemoryNote(id: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await axios.delete(`${API_BASE_URL}/memory-notes/${id}`, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error deleting memory note:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete memory note'
      };
    }
  }
}

export default new MemoryNoteService();

