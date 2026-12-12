import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { getAuthToken } from '../config/environment';

// Create axios instance with appropriate token
const createAxiosInstance = (useVendorToken: boolean = false) => {
  const vendorToken = localStorage.getItem('seahome_furniture_vendor_token');
  const mainAuthToken = getAuthToken(); // Get main auth token using environment config
  const adminToken = localStorage.getItem('seahome_token');
  const userToken = localStorage.getItem('seahome_user_token');
  
  // Check if user has furniture_vendor role from main auth
  const userData = localStorage.getItem('seahome_user');
  const isFurnitureVendorUser = userData ? (() => {
    try {
      const user = JSON.parse(userData);
      return user?.role === 'furniture_vendor';
    } catch {
      return false;
    }
  })() : false;
  
  let token = null;
  if (useVendorToken) {
    // For vendor operations, prefer vendor token, but fall back to main auth token if user has furniture_vendor role
    if (vendorToken) {
      token = vendorToken;
      console.log('🔑 Using vendor token for API call');
    } else if (isFurnitureVendorUser && mainAuthToken) {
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
    // For non-vendor operations, use main auth token or fallback tokens
    if (mainAuthToken) {
      token = mainAuthToken;
      console.log('🔑 Using main auth token for API call');
    } else if (adminToken) {
      token = adminToken;
      console.log('🔑 Using admin token for API call');
    } else if (userToken) {
      token = userToken;
      console.log('🔑 Using user token for API call');
    } else {
      console.log('❌ No authentication token found');
    }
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
export interface Furniture {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  subcategory?: string;
  brand?: string;
  material: string[];
  color: string[];
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: 'cm' | 'm' | 'inch' | 'ft';
  };
  weight?: number;
  images: string[];
  thumbnail: string;
  stock: number;
  sku: string;
  tags: string[];
  features: string[];
  assemblyRequired: boolean;
  warranty: {
    duration: number;
    terms: string;
  };
  vendor: {
    _id: string;
    companyName: string;
    email?: string;
    rating: number;
  };
  rating: number;
  reviewCount: number;
  totalSales: number;
  status: 'active' | 'inactive' | 'out_of_stock' | 'discontinued';
  isNewProduct: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isOnSale: boolean;
  saleEndDate?: string;
  shipping: {
    weight: number;
    dimensions: {
      length: number;
      width: number;
      height: number;
    };
    freeShipping: boolean;
    shippingCost?: number;
    deliveryTime: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateFurnitureData {
  name: string;
  description: string;
  price: number;
  category: string;
  subcategory?: string;
  brand?: string;
  material: string[];
  color: string[];
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: 'cm' | 'm' | 'inch' | 'ft';
  };
  weight?: number;
  images: string[];
  thumbnail?: string;
  stock: number;
  sku?: string;
  tags?: string[];
  features?: string[];
  assemblyRequired?: boolean;
  warranty: {
    duration: number;
    terms: string;
  };
  shipping: {
    weight: number;
    dimensions: {
      length: number;
      width: number;
      height: number;
    };
    freeShipping?: boolean;
    shippingCost?: number;
    deliveryTime: string;
  };
}

export interface FurnitureFilters {
  page?: number;
  limit?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  isNew?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  vendor?: string;
  status?: string;
}

interface FurniturePagination {
  current: number;
  pageSize: number;
  total: number;
  pages: number;
}

const getFurniturePagination = (
  pagination: Partial<FurniturePagination> | undefined,
  filters: FurnitureFilters | undefined,
  furniture: Furniture[]
): FurniturePagination => {
  const current = pagination?.current ?? filters?.page ?? 1;
  const pageSize = pagination?.pageSize ?? filters?.limit ?? 12;
  const total = pagination?.total ?? furniture.length;

  return {
    current,
    pageSize,
    total,
    pages: pagination?.pages ?? (pageSize > 0 ? Math.ceil(total / pageSize) : 0)
  };
};

// Public Services
export const furnitureService = {
  // Get all furniture (public)
  getAllFurniture: async (filters?: FurnitureFilters) => {
    try {
      const api = createAxiosInstance();
      const response = await api.get('/furniture', { params: filters });
      // Handle both array and object response formats
      if (response.data) {
        if (Array.isArray(response.data)) {
          return {
            furniture: response.data,
            success: true,
            pagination: getFurniturePagination(undefined, filters, response.data)
          };
        } else if (response.data.furniture) {
          return {
            ...response.data,
            pagination: getFurniturePagination(response.data.pagination, filters, response.data.furniture)
          };
        } else if (response.data.data && Array.isArray(response.data.data)) {
          return {
            furniture: response.data.data,
            success: true,
            pagination: getFurniturePagination(response.data.pagination, filters, response.data.data)
          };
        }
      }
      return {
        furniture: [],
        success: true,
        pagination: getFurniturePagination(undefined, filters, [])
      };
    } catch (error: any) {
      // Handle 503 Service Unavailable (database connection issues)
      if (error.response?.status === 503) {
        console.warn('⚠️ Database connection unavailable, returning empty furniture list');
        return {
          furniture: [],
          success: false,
          message: 'Service temporarily unavailable',
          pagination: getFurniturePagination(undefined, filters, [])
        };
      }
      console.error('❌ Error fetching furniture:', error);
      throw error;
    }
  },

  // Get furniture by ID (public)
  getFurnitureById: async (furnitureId: string) => {
    const api = createAxiosInstance();
    const response = await api.get(`/furniture/${furnitureId}`);
    return response.data;
  },

  // Search furniture (public)
  searchFurniture: async (query: string, page: number = 1, limit: number = 20) => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture/search', {
      params: { q: query, page, limit }
    });
    return response.data;
  },

  // Get furniture categories (public)
  getCategories: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/furniture/categories');
    return response.data;
  },

  // Update furniture (admin/vendor)
  updateFurniture: async (furnitureId: string, data: Partial<CreateFurnitureData & { status?: string; isFeatured?: boolean; isBestSeller?: boolean; isNewProduct?: boolean }>) => {
    const api = createAxiosInstance();
    const response = await api.put(`/furniture/${furnitureId}`, data);
    return response.data;
  },

  // Delete furniture (admin/vendor)
  deleteFurniture: async (furnitureId: string) => {
    const api = createAxiosInstance();
    const response = await api.delete(`/furniture/${furnitureId}`);
    return response.data;
  }
};

// Vendor Services
export const furnitureVendorService = {
  // Create furniture (vendor only)
  createFurniture: async (data: CreateFurnitureData) => {
    const api = createAxiosInstance(true); // Use vendor token
    const response = await api.post('/furniture', data);
    return response.data;
  },

  // Get vendor's furniture (vendor only)
  getVendorFurniture: async (filters?: FurnitureFilters) => {
    const api = createAxiosInstance(true); // Use vendor token
    const response = await api.get('/furniture/vendor/me', { params: filters });
    return response.data;
  },

  // Update furniture (vendor only)
  updateFurniture: async (furnitureId: string, data: Partial<CreateFurnitureData>) => {
    const api = createAxiosInstance(true); // Use vendor token
    const response = await api.put(`/furniture/${furnitureId}`, data);
    return response.data;
  },

  // Delete furniture (vendor only)
  deleteFurniture: async (furnitureId: string) => {
    const api = createAxiosInstance(true); // Use vendor token
    const response = await api.delete(`/furniture/${furnitureId}`);
    return response.data;
  },

  // Update furniture stock (vendor only)
  updateStock: async (furnitureId: string, stock: number, minStock?: number) => {
    const api = createAxiosInstance(true); // Use vendor token
    const response = await api.put(`/furniture/${furnitureId}/stock`, {
      stock,
      ...(minStock !== undefined && { minStock })
    });
    return response.data;
  },

  // Upload furniture images (vendor only)
  uploadFurnitureImages: async (files: File[]) => {
    console.log('📸 Uploading furniture images...');
    
    // Get token for authentication
    const vendorToken = localStorage.getItem('seahome_furniture_vendor_token');
    const mainAuthToken = getAuthToken();
    const adminToken = localStorage.getItem('seahome_token');
    const userToken = localStorage.getItem('seahome_user_token');
    
    // Check if user has furniture_vendor role
    const userData = localStorage.getItem('seahome_user');
    const isFurnitureVendorUser = userData ? (() => {
      try {
        const user = JSON.parse(userData);
        return user?.role === 'furniture_vendor';
      } catch {
        return false;
      }
    })() : false;
    
    // Determine which token to use
    let token = null;
    if (vendorToken) {
      token = vendorToken;
    } else if (isFurnitureVendorUser && mainAuthToken) {
      token = mainAuthToken;
    } else if (adminToken) {
      token = adminToken;
    } else if (userToken) {
      token = userToken;
    }
    
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });
    
    console.log('📸 FormData created with', files.length, 'files');
    console.log('📸 Using authentication for image upload');
    
    // Create a custom axios instance for file uploads without Content-Type header
    // The browser will automatically set Content-Type with boundary for FormData
    const uploadApi = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` })
        // Don't set Content-Type - let browser set it with boundary
      }
    });
    
    try {
      const response = await uploadApi.post('/furniture/upload-images', formData, {
        timeout: 60000, // 60 second timeout for large files
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            console.log(`📸 Upload progress: ${percentCompleted}%`);
          }
        }
      });
      console.log('📸 Image upload response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('📸 Upload API error:', error);
      console.error('📸 Error response:', error.response);
      console.error('📸 Error data:', error.response?.data);
      console.error('📸 Error status:', error.response?.status);
      console.error('📸 Error message:', error.message);
      
      // Re-throw with more context
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      } else if (error.message) {
        throw error;
      } else {
        throw new Error('Failed to upload image. Please check your connection and try again.');
      }
    }
  }
};

// Admin Services
export const furnitureAdminService = {
  // Get all furniture for admin
  getAdminFurniture: async (filters?: FurnitureFilters) => {
    const api = createAxiosInstance(); // Use admin token
    const response = await api.get('/furniture/admin/all', { params: filters });
    return response.data;
  },

  // Update furniture status (admin only)
  updateFurnitureStatus: async (
    furnitureId: string, 
    updates: {
      status?: string;
      isFeatured?: boolean;
      isBestSeller?: boolean;
    }
  ) => {
    const api = createAxiosInstance(); // Use admin token
    const response = await api.put(`/furniture/admin/${furnitureId}/status`, updates);
    return response.data;
  },

  // Delete furniture (admin only)
  deleteFurniture: async (furnitureId: string) => {
    console.log('🗑️ Admin service: Deleting furniture with ID:', furnitureId);
    const api = createAxiosInstance(); // Use admin token
    console.log('🗑️ Admin service: API instance created');
    
    try {
      // Try admin endpoint first
      console.log('🗑️ Trying admin endpoint: /furniture/admin/' + furnitureId);
      const response = await api.delete(`/furniture/admin/${furnitureId}`);
      console.log('🗑️ Admin service: Delete response:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🗑️ Admin endpoint failed, trying regular endpoint:', error);
      
      // Check if it's a 404 (endpoint doesn't exist) or other error
      if (error.response?.status === 404) {
        console.log('🗑️ Admin endpoint not found, trying regular endpoint');
        try {
          const response = await api.delete(`/furniture/${furnitureId}`);
          console.log('🗑️ Regular service: Delete response:', response.data);
          return response.data;
        } catch (regularError: any) {
          console.error('🗑️ Both endpoints failed:', regularError);
          throw regularError;
        }
      } else {
        // Re-throw the original error if it's not a 404
        throw error;
      }
    }
  }
};

// Category constants
export const FURNITURE_CATEGORIES = [
  { value: 'sofas', label: 'Sofas', icon: '🛋️' },
  { value: 'tables', label: 'Tables', icon: '🪑' },
  { value: 'chairs', label: 'Chairs', icon: '🪑' },
  { value: 'beds', label: 'Beds', icon: '🛏️' },
  { value: 'storage', label: 'Storage', icon: '🗄️' },
  { value: 'lighting', label: 'Lighting', icon: '💡' },
  { value: 'decor', label: 'Decor', icon: '🎨' },
  { value: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { value: 'bathroom', label: 'Bathroom', icon: '🚿' },
  { value: 'office', label: 'Office', icon: '💻' },
  { value: 'outdoor', label: 'Outdoor', icon: '🌿' }
];

export const FURNITURE_MATERIALS = [
  'Wood', 'Metal', 'Glass', 'Plastic', 'Fabric', 'Leather', 
  'Bamboo', 'Rattan', 'Marble', 'Stone', 'Ceramic', 'Composite'
];

export const FURNITURE_COLORS = [
  'White', 'Black', 'Brown', 'Gray', 'Beige', 'Natural', 
  'Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange'
];

export const DIMENSION_UNITS = [
  { value: 'cm', label: 'Centimeters (cm)' },
  { value: 'm', label: 'Meters (m)' },
  { value: 'inch', label: 'Inches (in)' },
  { value: 'ft', label: 'Feet (ft)' }
];

export const WARRANTY_UNITS = [
  { value: 'months', label: 'Months' },
  { value: 'years', label: 'Years' }
];

