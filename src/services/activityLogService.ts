import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface ActivityLogItem {
  _id: string;
  actorId?: string;
  actorRole?: string;
  actorName?: string;
  targetUserId?: string;
  targetCompanyId?: string;
  category: 'auth' | 'application' | 'visit' | 'property_request' | 'property' | 'favorite' | 'system';
  action: string;
  title: string;
  description: string;
  referenceId?: string;
  propertyTitle?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('seahome_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const activityLogService = {
  async getMyLogs(): Promise<{ success: boolean; data: ActivityLogItem[] }> {
    const res = await axios.get(`${API_BASE_URL}/activity-logs/me`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async getCompanyLogs(): Promise<{ success: boolean; data: ActivityLogItem[] }> {
    const res = await axios.get(`${API_BASE_URL}/activity-logs/company`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },
};

export default activityLogService;
