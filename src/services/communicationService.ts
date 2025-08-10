import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

class CommunicationService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Send communication between any parties
  async sendCommunication(communicationData: {
    senderId: string;
    senderType: 'user' | 'admin' | 'company';
    recipientId: string;
    recipientType: 'user' | 'admin' | 'company';
    subject: string;
    message: string;
    messageType?: 'email' | 'internal_note' | 'system_notification';
    relatedRequestId?: string;
    relatedPropertyId?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    category: 'property_request' | 'team_coordination' | 'company_collaboration' | 'user_support' | 'system_update';
    tags?: string[];
    attachments?: Array<{
      filename: string;
      path: string;
      size: number;
      type: string;
    }>;
  }) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/communications/send`,
        communicationData,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error sending communication:', error);
      throw error;
    }
  }

  // Get communications for current user
  async getMyCommunications(params?: {
    category?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/communications/my-communications`,
        {
          headers: this.getAuthHeaders(),
          params
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching communications:', error);
      throw error;
    }
  }

  // Get all communications (admin only)
  async getAllCommunications(params?: {
    category?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/communications/admin/communications`,
        {
          headers: this.getAuthHeaders(),
          params
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching all communications:', error);
      throw error;
    }
  }

  // Mark communication as read
  async markAsRead(communicationId: string) {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/communications/${communicationId}/read`,
        {},
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error marking communication as read:', error);
      throw error;
    }
  }

  // Get communication statistics
  async getCommunicationStats() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/communications/stats`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching communication stats:', error);
      throw error;
    }
  }

  // Get admin communication statistics
  async getAdminCommunicationStats() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/communications/admin/stats`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching admin communication stats:', error);
      throw error;
    }
  }

  // Send user to admin communication
  async sendUserToAdmin(userId: string, subject: string, message: string, relatedRequestId?: string) {
    return this.sendCommunication({
      senderId: userId,
      senderType: 'user',
      recipientId: 'admin', // You'll need to get actual admin ID
      recipientType: 'admin',
      subject,
      message,
      category: 'user_support',
      relatedRequestId
    });
  }

  // Send admin to user communication
  async sendAdminToUser(adminId: string, userId: string, subject: string, message: string, relatedRequestId?: string) {
    return this.sendCommunication({
      senderId: adminId,
      senderType: 'admin',
      recipientId: userId,
      recipientType: 'user',
      subject,
      message,
      category: 'property_request',
      relatedRequestId
    });
  }

  // Send admin to admin communication
  async sendAdminToAdmin(senderId: string, recipientId: string, subject: string, message: string) {
    return this.sendCommunication({
      senderId,
      senderType: 'admin',
      recipientId,
      recipientType: 'admin',
      subject,
      message,
      category: 'team_coordination'
    });
  }

  // Send company to company communication
  async sendCompanyToCompany(senderId: string, recipientId: string, subject: string, message: string) {
    return this.sendCommunication({
      senderId,
      senderType: 'company',
      recipientId,
      recipientType: 'company',
      subject,
      message,
      category: 'company_collaboration'
    });
  }

  // Send admin to company communication
  async sendAdminToCompany(adminId: string, companyId: string, subject: string, message: string, relatedPropertyId?: string) {
    return this.sendCommunication({
      senderId: adminId,
      senderType: 'admin',
      recipientId: companyId,
      recipientType: 'company',
      subject,
      message,
      category: 'company_collaboration',
      relatedPropertyId
    });
  }

  // Send company to user communication
  async sendCompanyToUser(companyId: string, userId: string, subject: string, message: string, relatedRequestId?: string) {
    return this.sendCommunication({
      senderId: companyId,
      senderType: 'company',
      recipientId: userId,
      recipientType: 'user',
      subject,
      message,
      category: 'property_request',
      relatedRequestId
    });
  }

  // Send user to company communication
  async sendUserToCompany(userId: string, companyId: string, subject: string, message: string, relatedRequestId?: string) {
    return this.sendCommunication({
      senderId: userId,
      senderType: 'user',
      recipientId: companyId,
      recipientType: 'company',
      subject,
      message,
      category: 'property_request',
      relatedRequestId
    });
  }
}

export default new CommunicationService(); 