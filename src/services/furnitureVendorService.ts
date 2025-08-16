import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Create axios instance with token
const createAxiosInstance = () => {
  const token = localStorage.getItem('seahome_furniture_vendor_token');
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  });
};

// Types
export interface FurnitureVendor {
  _id: string;
  companyName: string;
  email: string;
  contactPerson: string;
  phone: string;
  address: string;
  website?: string;
  description?: string;
  logo?: string;
  status: 'active' | 'inactive' | 'pending';
  rating: number;
  totalProducts: number;
  totalSales: number;
  commission: number;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    routingNumber: string;
    accountHolderName: string;
  };
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VendorRegistrationData {
  companyName: string;
  email: string;
  password: string;
  contactPerson: string;
  phone: string;
  address: string;
  website?: string;
  description?: string;
}

export interface VendorLoginData {
  email: string;
  password: string;
}

export interface VendorStats {
  totalProducts: number;
  activeProducts: number;
  featuredProducts: number;
  lowStockProducts: number;
  totalSales: number;
  totalRevenue: number;
  avgRating: number;
  vendorRating: number;
  commission: number;
}

// Authentication Services
export const furnitureVendorService = {
  // Register vendor
  register: async (data: VendorRegistrationData) => {
    const response = await axios.post(`${API_BASE_URL}/furniture-vendors/register`, data);
    return response.data;
  },

  // Login vendor
  login: async (data: VendorLoginData) => {
    const response = await axios.post(`${API_BASE_URL}/furniture-vendors/login`, data);
    
    if (response.data.token) {
      localStorage.setItem('seahome_furniture_vendor_token', response.data.token);
      // Backend returns vendor data in response.data.data
      const vendorData = response.data.data || response.data.vendor;
      localStorage.setItem('seahome_furniture_vendor', JSON.stringify(vendorData));
    }
    
    return response.data;
  },

  // Logout vendor
  logout: () => {
    localStorage.removeItem('seahome_furniture_vendor_token');
    localStorage.removeItem('seahome_furniture_vendor');
  },

  // Get current vendor from localStorage
  getCurrentVendor: (): FurnitureVendor | null => {
    const vendorData = localStorage.getItem('seahome_furniture_vendor');
    return vendorData ? JSON.parse(vendorData) : null;
  },

  // Check if vendor is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('seahome_furniture_vendor_token');
    const vendor = localStorage.getItem('seahome_furniture_vendor');
    return !!(token && vendor);
  },

  // Get vendor profile
  getProfile: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/profile');
    
    // Update localStorage with latest data
    // Backend returns vendor data in response.data.data
    const vendorData = response.data.data || response.data.vendor;
    localStorage.setItem('seahome_furniture_vendor', JSON.stringify(vendorData));
    
    return response.data;
  },

  // Update vendor profile
  updateProfile: async (data: Partial<FurnitureVendor>) => {
    const api = createAxiosInstance();
    const response = await api.put('/furniture-vendors/profile', data);
    
    // Update localStorage with latest data
    // Backend returns vendor data in response.data.data
    const vendorData = response.data.data || response.data.vendor;
    localStorage.setItem('seahome_furniture_vendor', JSON.stringify(vendorData));
    
    return response.data;
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string) => {
    const api = createAxiosInstance();
    const response = await api.put('/furniture-vendors/change-password', {
      currentPassword,
      newPassword
    });
    return response.data;
  },

  // Get vendor stats
  getStats: async (): Promise<{ stats: VendorStats }> => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/stats');
    // Backend returns stats in response.data
    return {
      stats: response.data.data || response.data.stats
    };
  }
};

// Admin Services
export const furnitureVendorAdminService = {
  // Get all vendors (Admin only)
  getAllVendors: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }) => {
    const token = localStorage.getItem('seahome_token'); // Use admin token
    const api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      }
    });

    const response = await api.get('/furniture-vendors/admin/all', { params });
    return response.data;
  },

  // Update vendor status (Admin only)
  updateVendorStatus: async (vendorId: string, status: string) => {
    const token = localStorage.getItem('seahome_token'); // Use admin token
    const api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      }
    });

    const response = await api.put(`/furniture-vendors/admin/${vendorId}/status`, { status });
    return response.data;
  },

  // Delete vendor (Admin only)
  deleteVendor: async (vendorId: string) => {
    const token = localStorage.getItem('seahome_token'); // Use admin token
    const api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      }
    });

    const response = await api.delete(`/furniture-vendors/admin/${vendorId}`);
    return response.data;
  }
};

