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
    // Use same token retrieval as agent service for consistency
    const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token') || localStorage.getItem('seahome_user_token');
    if (!token) {
      console.warn('⚠️ No authentication token found for memory note service');
      return {
        'Content-Type': 'application/json'
      };
    }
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
      const response = await axios.post(`${API_BASE_URL}/memory-notes`, noteData, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error: any) {
      console.error('Error creating memory note:', error);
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

