import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface CompanyAgentPermissions {
  overview: boolean;
  properties: boolean;
  appliedProperties: boolean;
  propertyRequests: boolean;
  visitRequests: boolean;
  settings: boolean;
}

export interface LanguageSkill {
  language: string;
  level: string;
}

export interface CompanySubAgent {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  country?: string;
  position?: string;
  bio?: string;
  specializations?: string[];
  languages?: string[];
  languageSkills?: LanguageSkill[];
  avatar?: string | null;
  role: 'company_agent';
  parentCompanyId?: string | null;
  isActive: boolean;
  agentPermissions: CompanyAgentPermissions;
  createdAt?: string;
  updatedAt?: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('seahome_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const companySubAgentService = {
  listSubAgents: async (): Promise<CompanySubAgent[]> => {
    const res = await axios.get(`${API_BASE_URL}/companies/agents`, {
      headers: getAuthHeaders(),
    });
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  createSubAgent: async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    country?: string;
    position?: string;
    bio?: string;
    specializations?: string[];
    languageSkills?: LanguageSkill[];
    agentPermissions: CompanyAgentPermissions;
  }): Promise<{ success: boolean; data?: CompanySubAgent; message?: string }> => {
    const res = await axios.post(`${API_BASE_URL}/companies/agents`, payload, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  updateSubAgent: async (
    id: string,
    payload: Partial<{
      name: string;
      email: string;
      phone: string;
      address: string;
      country: string;
      position: string;
      bio: string;
      specializations: string[];
      languageSkills: LanguageSkill[];
      isActive: boolean;
      agentPermissions: CompanyAgentPermissions;
    }>
  ): Promise<{ success: boolean; data?: CompanySubAgent; message?: string }> => {
    const res = await axios.put(`${API_BASE_URL}/companies/agents/${id}`, payload, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  toggleSubAgentStatus: async (
    id: string,
    isActive: boolean
  ): Promise<{ success: boolean; data?: CompanySubAgent; message?: string }> => {
    const res = await axios.patch(
      `${API_BASE_URL}/companies/agents/${id}/toggle-status`,
      { isActive },
      { headers: getAuthHeaders() }
    );
    return res.data;
  },

  resetSubAgentPassword: async (
    id: string,
    password: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await axios.put(
      `${API_BASE_URL}/companies/agents/${id}/reset-password`,
      { password },
      { headers: getAuthHeaders() }
    );
    return res.data;
  },

  deleteSubAgent: async (id: string): Promise<{ success: boolean; message?: string }> => {
    const res = await axios.delete(`${API_BASE_URL}/companies/agents/${id}`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },
};

export default companySubAgentService;
