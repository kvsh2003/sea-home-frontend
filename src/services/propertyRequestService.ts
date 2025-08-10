import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

class PropertyRequestService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token');
    console.log('🔑 Token for property requests:', token ? 'Present' : 'Missing');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  // Validate token by making a test request
  private async validateToken(): Promise<boolean> {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        return false;
      }

      // Make a simple test request to validate token
      const response = await axios.get(`${API_BASE_URL}/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      return response.status === 200;
    } catch (error) {
      console.error('❌ Token validation failed:', error);
      return false;
    }
  }

  // Get all property requests (admin only)
  async getAllPropertyRequests() {
    try {
      console.log('📡 Fetching property requests from:', `${API_BASE_URL}/property-requests`);
      const headers = this.getAuthHeaders();
      console.log('📡 Request headers:', headers);
      
      const response = await axios.get(`${API_BASE_URL}/property-requests`, {
        headers,
      });
      
      console.log('✅ Property requests response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error fetching property requests:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        console.log('❌ Authentication failed, returning error without clearing tokens');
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

  // Get user's own property requests
  async getUserPropertyRequests() {
    try {
      const response = await axios.get(`${API_BASE_URL}/property-requests/user`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user property requests:', error);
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

  // Delete property request
  async deletePropertyRequest(id: string) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/property-requests/${id}`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error deleting property request:', error);
      throw error;
    }
  }

  // Delete multiple property requests
  async deleteMultiplePropertyRequests(ids: string[]) {
    try {
      const deletePromises = ids.map(id => this.deletePropertyRequest(id));
      const results = await Promise.allSettled(deletePromises);
      
      const successful = results.filter(result => result.status === 'fulfilled').length;
      const failed = results.filter(result => result.status === 'rejected').length;
      
      return {
        successful,
        failed,
        total: ids.length,
        results
      };
    } catch (error) {
      console.error('Error deleting multiple property requests:', error);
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

  // Delete a specific applied apartment from a property request
  async deleteAppliedApartment(propertyRequestId: string, apartmentId: string) {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/property-requests/${propertyRequestId}/applied-apartments/${apartmentId}`,
        {
          headers: this.getAuthHeaders(),
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error deleting applied apartment:', error);
      throw error;
    }
  }

  // Delete multiple applications
  async deleteMultipleApplications(applicationIds: string[]) {
    try {
      const deletePromises = applicationIds.map(id => {
        // For applications, we need to delete the entire property request
        return this.deletePropertyRequest(id);
      });
      const results = await Promise.allSettled(deletePromises);
      
      const successful = results.filter(result => result.status === 'fulfilled').length;
      const failed = results.filter(result => result.status === 'rejected').length;
      
      return {
        successful,
        failed,
        total: applicationIds.length,
        results
      };
    } catch (error) {
      console.error('Error deleting multiple applications:', error);
      throw error;
    }
  }
}

export default new PropertyRequestService(); 