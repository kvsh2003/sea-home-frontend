import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

class AgentApartmentService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_agent_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Get all apartments for agent
  async getAllApartmentsForAgent() {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching apartments for agent:', error);
      throw error;
    }
  }

  // Get apartment by ID
  async getApartmentById(id: string) {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments/${id}`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching apartment:', error);
      throw error;
    }
  }

  // Update apartment
  async updateApartment(id: string, data: any) {
    try {
      const response = await axios.put(`${API_BASE_URL}/apartments/${id}`, data, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error updating apartment:', error);
      throw error;
    }
  }

  // Delete apartment
  async deleteApartment(id: string) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/apartments/${id}`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error deleting apartment:', error);
      throw error;
    }
  }

  // Get apartment statistics
  async getApartmentStats() {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments/stats`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching apartment stats:', error);
      throw error;
    }
  }
}

export default new AgentApartmentService();
