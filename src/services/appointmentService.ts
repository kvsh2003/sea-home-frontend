import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface Appointment {
  _id: string;
  apartmentId: string;
  apartmentTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  createdAt: string;
  // Backward compatibility fields
  user?: string | { _id: string; name: string; email: string };
  apartment?: string | { _id: string; title: string; location: string; company?: string };
  updatedAt?: string;
}

export interface CreateAppointmentRequest {
  apartmentId: string;
  date: string;
  time: string;
  notes?: string;
}

export interface UpdateAppointmentRequest {
  date?: string;
  time?: string;
  notes?: string;
  status?: string;
}

class AppointmentService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Get all appointments for a company
  async getCompanyAppointments() {
    try {
      const response = await axios.get(`${API_BASE_URL}/appointments/company`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching company appointments:', error);
      throw error;
    }
  }

  // Get all appointments (admin only) - for backward compatibility
  async getAllAppointments() {
    try {
      const response = await axios.get(`${API_BASE_URL}/appointments/admin/all`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching all appointments:', error);
      throw error;
    }
  }

  // Get user's appointments - for backward compatibility
  async getMyAppointments() {
    try {
      const response = await axios.get(`${API_BASE_URL}/appointments/me`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user appointments:', error);
      throw error;
    }
  }

  // Create a new appointment
  async createAppointment(appointmentData: CreateAppointmentRequest) {
    try {
      const response = await axios.post(`${API_BASE_URL}/appointments`, appointmentData, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  }

  // Update appointment status
  async updateAppointmentStatus(appointmentId: string, status: 'confirmed' | 'cancelled') {
    try {
      const response = await axios.put(`${API_BASE_URL}/appointments/${appointmentId}/${status === 'confirmed' ? 'confirm' : 'cancel'}`, {}, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error updating appointment status:', error);
      throw error;
    }
  }

  // Update appointment details
  async updateAppointment(appointmentId: string, appointmentData: UpdateAppointmentRequest) {
    try {
      const response = await axios.put(`${API_BASE_URL}/appointments/${appointmentId}`, appointmentData, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error updating appointment:', error);
      throw error;
    }
  }

  // Cancel appointment
  async cancelAppointment(appointmentId: string) {
    try {
      const response = await axios.put(`${API_BASE_URL}/appointments/${appointmentId}/cancel`, {}, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      throw error;
    }
  }

  // Get appointment analytics
  async getAppointmentAnalytics() {
    try {
      const response = await axios.get(`${API_BASE_URL}/appointments/analytics`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching appointment analytics:', error);
      throw error;
    }
  }

  // Get appointments by date range
  async getAppointmentsByDateRange(startDate: string, endDate: string) {
    try {
      const response = await axios.get(`${API_BASE_URL}/appointments/range`, {
        params: { startDate, endDate },
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching appointments by date range:', error);
      throw error;
    }
  }

  // Delete multiple appointments (admin only) - for backward compatibility
  async deleteMultipleAppointments(appointmentIds: string[]) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/appointments/bulk-delete`, {
        headers: this.getAuthHeaders(),
        data: { appointmentIds }
      });
      return response.data;
    } catch (error) {
      console.error('Error deleting multiple appointments:', error);
      throw error;
    }
  }
}

export default new AppointmentService(); 