import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { getAuthToken, getUserData } from '../config/environment';

// Create axios instance with token
const createAxiosInstance = () => {
  // Check for vendor token first
  const vendorToken = localStorage.getItem('seahome_furniture_vendor_token');
  
  // If no vendor token, check if user has furniture_vendor role with main auth token
  let token = vendorToken;
  
  if (!token) {
    const mainAuthToken = getAuthToken(); // Get main auth token using environment config
    const adminToken = localStorage.getItem('seahome_token');
    const userToken = localStorage.getItem('seahome_user_token');
    
    // Check if user has furniture_vendor role from main auth
    const user = getUserData();
    const isFurnitureVendorUser = user?.role === 'furniture_vendor';
    
    // Use main auth token if user has furniture_vendor role
    if (isFurnitureVendorUser && mainAuthToken) {
      token = mainAuthToken;
      console.log('🔑 Using main auth token for furniture vendor (user has furniture_vendor role)');
    } else if (adminToken) {
      token = adminToken;
      console.log('🔑 Using admin token as fallback for vendor API call');
    } else if (userToken) {
      token = userToken;
      console.log('🔑 Using user token as fallback for vendor API call');
    } else {
      console.log('❌ No authentication token found for vendor operations');
    }
  } else {
    console.log('🔑 Using vendor token for API call');
  }
  
  console.log('🔑 Token exists:', !!token);
  console.log('🔑 Token preview:', token ? `${token.substring(0, 20)}...` : 'null');
  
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
  businessLicense: string;
  email: string;
  password: string;
  contactPerson: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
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
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  avgRating: number;
  vendorRating: number;
  commission: number;
  monthlyRevenue?: Array<{ month: string; revenue: number }>;
  lowStockAlerts?: Array<{ product: string; currentStock: number; minStock: number }>;
}

// Authentication Services
export const furnitureVendorService = {
  // Register vendor
  register: async (data: VendorRegistrationData) => {
    const response = await axios.post(`${API_BASE_URL}/furniture-vendors/register`, {
      ...data,
      name: data.contactPerson,
    });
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
  },

  // Get orders
  getOrders: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/orders');
    return response.data;
  },

  // Get customers
  getCustomers: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/customers');
    return response.data;
  },

  // Get inventory
  getInventory: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/inventory');
    return response.data;
  },

  // Get payments
  getPayments: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/payments');
    return response.data;
  },

  // Get deliveries
  getDeliveries: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/deliveries');
    return response.data;
  },

  // Get promotions
  getPromotions: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/promotions');
    return response.data;
  },

  // Get analytics
  getAnalytics: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/analytics');
    return response.data;
  },

  // Get settings
  getSettings: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture-vendors/settings');
    return response.data;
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

