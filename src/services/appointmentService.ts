import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Appointment interface
export interface Appointment {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  apartment: string | { _id: string; title: string; location: string; company?: string };
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Create appointment service
const appointmentService = {
  // Create a new appointment (visit request)
  createAppointment: async (appointmentData: {
    apartmentId: string;
    date: string;
    time: string;
    notes?: string;
  }): Promise<{ success: boolean; data?: Appointment; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.post(
        `${API_BASE_URL}/appointments`,
        appointmentData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Create appointment error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create appointment',
      };
    }
  },

  // Get user's appointments
  getMyAppointments: async (): Promise<{ success: boolean; data?: Appointment[]; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.get(
        `${API_BASE_URL}/appointments/me`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Get appointments error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch appointments',
      };
    }
  },

  // Update appointment (only for pending appointments)
  updateAppointment: async (
    appointmentId: string,
    updateData: {
      date?: string;
      time?: string;
      notes?: string;
    }
  ): Promise<{ success: boolean; data?: Appointment; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.put(
        `${API_BASE_URL}/appointments/${appointmentId}`,
        updateData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Update appointment error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update appointment',
      };
    }
  },

  // Get all appointments (admin only)
  getAllAppointments: async (): Promise<{ success: boolean; data?: Appointment[]; message?: string; requiresReauth?: boolean }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
          requiresReauth: true
        };
      }

      const response = await axios.get(
        `${API_BASE_URL}/appointments/admin/all`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Get all appointments error:', error);
      
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        console.log('❌ Authentication failed, returning error without clearing tokens');
        return {
          success: false,
          message: 'Your session has expired. Please log in again.',
          requiresReauth: true
        };
      }
      
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch appointments',
      };
    }
  },

  // Delete appointment (admin only)
  deleteAppointment: async (appointmentId: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.delete(
        `${API_BASE_URL}/appointments/${appointmentId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Delete appointment error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete appointment',
      };
    }
  },

  // Confirm appointment (company/admin only)
  confirmAppointment: async (appointmentId: string): Promise<{ success: boolean; data?: Appointment; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.put(
        `${API_BASE_URL}/appointments/${appointmentId}/confirm`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Confirm appointment error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to confirm appointment',
      };
    }
  },

  // Cancel appointment (company/admin only)
  cancelAppointment: async (appointmentId: string): Promise<{ success: boolean; data?: Appointment; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.put(
        `${API_BASE_URL}/appointments/${appointmentId}/cancel`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Cancel appointment error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to cancel appointment',
      };
    }
  },

  // Delete multiple appointments (admin only)
  deleteMultipleAppointments: async (appointmentIds: string[]): Promise<{ successful: number; failed: number; message?: string }> => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.delete(
        `${API_BASE_URL}/appointments/bulk-delete`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          data: { appointmentIds }
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Delete multiple appointments error:', error);
      return {
        successful: 0,
        failed: appointmentIds.length,
        message: error.response?.data?.message || 'Failed to delete appointments',
      };
    }
  },
};

export default appointmentService; 