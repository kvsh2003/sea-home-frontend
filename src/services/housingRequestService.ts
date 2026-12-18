import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { getAuthToken } from '../config/environment';

export interface HousingRequest {
  _id?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerUserId?: string; // Customer User ID (for agent-submitted requests)
  requestDate: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  rentBudget: string;
  initialCost: string;
  residents?: string;
  moveInDate: string;
  layout?: string;
  japaneseLevel?: string;
  visaType?: string;
  country?: string;
  prefecture?: string;
  city?: string;
  stationName?: string;
  schoolLocation?: string;
  schoolName?: string;
  workplaceLocation?: string;
  workplaceName?: string;
  numberOfPersons?: string;
  relation?: string;
  hasJapaneseEmergencyContact?: string;
  customerSnsLink?: string;
  customerSnsGroupLink?: string;
  hasChildrenUnder10?: string;
  additionalNotes?: string;
  countryCode?: string;
  phoneNumber?: string;
  whatsappAvailable?: boolean;
  ignoredBy?: string[];
  isIgnored?: boolean;
  customerAvatar?: string;
  acceptedBy?: Array<{
    companyId: string;
    companyName: string;
    companyEmail?: string;
    acceptedAt?: string;
  }>;
  isAcceptedByMe?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HousingRequestResponse {
  success: boolean;
  message: string;
  data?: HousingRequest | HousingRequest[];
  companyEmails?: string[];
  notifiedCompaniesCount?: number;
  company?: { name: string; email?: string };
  meta?: {
    totalActive: number;
    ignoredCount: number;
  };
}

class HousingRequestService {
  // Submit a new housing request
  async submitHousingRequest(requestData: Omit<HousingRequest, '_id' | 'createdAt' | 'updatedAt'>): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.post(`${API_BASE_URL}/homepage-property-requests`, requestData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error submitting housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to submit housing request'
      };
    }
  }

  // Get all housing requests (for admin)
  async getAllHousingRequests(): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/homepage-property-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching housing requests:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch housing requests'
      };
    }
  }

  // Get housing requests by customer ID
  async getHousingRequestsByCustomer(customerId: string): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/homepage-property-requests/user`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching customer housing requests:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch customer housing requests'
      };
    }
  }

  // Update housing request status (for admin)
  async updateHousingRequestStatus(requestId: string, status: HousingRequest['status']): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.put(`${API_BASE_URL}/homepage-property-requests/${requestId}`, { status }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating housing request status:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update housing request status'
      };
    }
  }

  // Delete housing request
  async deleteHousingRequest(requestId: string): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.delete(`${API_BASE_URL}/homepage-property-requests/${requestId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error deleting housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete housing request'
      };
    }
  }

  // Cancel (delete) user's own housing request
  async cancelUserHousingRequest(requestId: string): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.delete(`${API_BASE_URL}/homepage-property-requests/user/${requestId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error cancelling housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to cancel housing request'
      };
    }
  }

  // Get all active housing requests for company dashboard
  async getCompanyHousingRequests(includeIgnored = false): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${API_BASE_URL}/homepage-property-requests/company?includeIgnored=${includeIgnored}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching company housing requests:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch company housing requests'
      };
    }
  }

  // Ignore or restore a housing request for the logged-in company
  async toggleIgnoreCompanyHousingRequest(requestId: string, ignore: boolean): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.patch(
        `${API_BASE_URL}/homepage-property-requests/company/${requestId}/ignore`,
        { ignore },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating ignore status:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update ignore status'
      };
    }
  }

  // Accept a housing request for the logged-in company
  async acceptCompanyHousingRequest(requestId: string): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.patch(
        `${API_BASE_URL}/homepage-property-requests/company/${requestId}/accept`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error accepting housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to accept housing request'
      };
    }
  }

  // Update a housing request from company dashboard
  async updateCompanyHousingRequest(requestId: string, data: Partial<HousingRequest> & { targetUserId?: string }): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.put(
        `${API_BASE_URL}/homepage-property-requests/company/${requestId}`,
        data,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating company housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update housing request'
      };
    }
  }

  // Delete a housing request from company dashboard
  async deleteCompanyHousingRequest(requestId: string): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.delete(
        `${API_BASE_URL}/homepage-property-requests/company/${requestId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error deleting company housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete housing request'
      };
    }
  }

  // Get housing request by ID
  async getHousingRequestById(requestId: string): Promise<HousingRequestResponse> {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/homepage-property-requests/${requestId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching housing request:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch housing request'
      };
    }
  }
}

const housingRequestService = new HousingRequestService();
export default housingRequestService;
