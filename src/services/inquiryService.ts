import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface Inquiry {
  _id: string;
  apartmentId: string;
  apartmentTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  message: string;
  status: 'pending' | 'replied' | 'closed';
  createdAt: string;
  repliedAt?: string;
  reply?: string;
}

export interface CreateInquiryRequest {
  apartmentId: string;
  message: string;
}

export interface ReplyToInquiryRequest {
  reply: string;
}

class InquiryService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Get all inquiries (Admin / Marketing)
  async getAllInquiries(params?: { status?: Inquiry['status']; page?: number; limit?: number }) {
    try {
      const response = await axios.get(`${API_BASE_URL}/inquiries/admin/all`, {
        headers: this.getAuthHeaders(),
        params,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching all inquiries:', error);
      throw error;
    }
  }

  // Get all inquiries for a company
  async getCompanyInquiries() {
    try {
      const response = await axios.get(`${API_BASE_URL}/inquiries/company`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching company inquiries:', error);
      throw error;
    }
  }

  // Create a new inquiry
  async createInquiry(inquiryData: CreateInquiryRequest) {
    try {
      const response = await axios.post(`${API_BASE_URL}/inquiries`, inquiryData, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error creating inquiry:', error);
      throw error;
    }
  }

  // Reply to an inquiry
  async replyToInquiry(inquiryId: string, replyData: ReplyToInquiryRequest) {
    try {
      const response = await axios.post(`${API_BASE_URL}/inquiries/${inquiryId}/reply`, replyData, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error replying to inquiry:', error);
      throw error;
    }
  }

  // Update inquiry status
  async updateInquiryStatus(inquiryId: string, status: string) {
    try {
      const response = await axios.patch(`${API_BASE_URL}/inquiries/${inquiryId}/status`, { status }, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error updating inquiry status:', error);
      throw error;
    }
  }

  // Get inquiry analytics
  async getInquiryAnalytics() {
    try {
      const response = await axios.get(`${API_BASE_URL}/inquiries/analytics`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching inquiry analytics:', error);
      throw error;
    }
  }
}

export default new InquiryService();
