import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface PropertyPermissionRequestItem {
  _id: string;
  companyId: string;
  apartmentId: string;
  apartmentTitle: string;
  requesterId: string;
  requesterName: string;
  requesterEmail?: string;
  ownerId: string;
  ownerName: string;
  ownerRole: string;
  actionType: 'edit' | 'delete' | 'both';
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  decisionNote?: string;
  decidedBy?: {
    userId?: string;
    name?: string;
    role?: string;
  };
  decidedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('seahome_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const propertyPermissionService = {
  async listRequests(): Promise<PropertyPermissionRequestItem[]> {
    const res = await axios.get(`${API_BASE_URL}/property-permission-requests`, {
      headers: getAuthHeaders(),
    });
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  async createRequest(payload: {
    apartmentId: string;
    actionType: 'edit' | 'delete' | 'both';
    reason?: string;
  }): Promise<{ success: boolean; message?: string; data?: PropertyPermissionRequestItem }> {
    const res = await axios.post(`${API_BASE_URL}/property-permission-requests`, payload, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async decideRequest(
    id: string,
    status: 'approved' | 'rejected',
    decisionNote?: string
  ): Promise<{ success: boolean; message?: string; data?: PropertyPermissionRequestItem }> {
    const res = await axios.patch(
      `${API_BASE_URL}/property-permission-requests/${id}/decide`,
      { status, decisionNote },
      { headers: getAuthHeaders() }
    );
    return res.data;
  },

  async removeRequest(id: string): Promise<{ success: boolean; message?: string }> {
    const res = await axios.delete(`${API_BASE_URL}/property-permission-requests/${id}`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },
};

export default propertyPermissionService;
