import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export type MarketingEmailRow = {
  email: string;
  name?: string;
  role?: string;
  source?: string;
};

export type ListMarketingEmailsResponse = {
  success: boolean;
  data: MarketingEmailRow[];
  total: number;
};

export type BulkEmailAudience = {
  roles?: string[];
  includeUsers?: boolean;
  includeCompanies?: boolean;
  includeCompanyEmails?: boolean;
  onlyVerified?: boolean;
};

export type BulkEmailRequest = {
  subject: string;
  html: string;
  text?: string;
  audience?: BulkEmailAudience;
  testTo?: string;
};

class MarketingEmailService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async listEmails(params?: {
    search?: string;
    roles?: string[];
    includeUsers?: boolean;
    includeCompanies?: boolean;
    includeCompanyEmails?: boolean;
    onlyVerified?: boolean;
  }): Promise<ListMarketingEmailsResponse> {
    const query: any = { ...(params || {}) };
    if (Array.isArray(query.roles)) query.roles = query.roles.join(',');

    const res = await axios.get(`${API_BASE_URL}/marketing/emails`, {
      headers: this.getAuthHeaders(),
      params: query,
    });
    return res.data;
  }

  async sendBulkEmail(payload: BulkEmailRequest): Promise<any> {
    const res = await axios.post(`${API_BASE_URL}/marketing/email/bulk`, payload, {
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
    });
    return res.data;
  }
}

export default new MarketingEmailService();

