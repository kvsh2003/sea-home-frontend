import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface CompanyCustomerOption {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  profilePicture?: string;
  photo?: string;
  country?: string;
}

export interface CompanyPropertyOption {
  _id: string;
  title: string;
  location?: string;
  propertyAddress?: string;
  rent?: number;
  currency?: string;
  billingPeriod?: string;
  listingPurpose?: string;
  propertyType?: string;
  layout?: string;
  area?: number;
  size?: number;
  bedrooms?: number;
  bathrooms?: number;
  status?: string;
  images?: string[];
  units?: Array<{
    unitNumber: string;
    rent?: number;
    price?: number;
    layout?: string;
    floor?: string | number;
    size?: number;
    area?: number;
    status?: string;
  }>;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('seahome_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const companyCustomerService = {
  searchCustomers: async (q = ''): Promise<CompanyCustomerOption[]> => {
    const res = await axios.get(`${API_BASE_URL}/users/customers`, {
      params: q ? { q } : undefined,
      headers: getAuthHeaders(),
    });
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  getCompanyProperties: async (): Promise<CompanyPropertyOption[]> => {
    const res = await axios.get(`${API_BASE_URL}/apartments/company/properties`, {
      headers: getAuthHeaders(),
    });
    const list = res.data?.data || res.data?.apartments || res.data;
    return Array.isArray(list) ? list : [];
  },
};

export default companyCustomerService;
