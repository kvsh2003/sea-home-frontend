import axios from 'axios';
import { API_BASE_URL, getApiUrl } from '../config/api';
import { getAuthToken, getUploadUrl } from '../config/environment';
import { normalizeImageUrl as normalizeImageUrlShared } from '../utils/imageUrl';

export interface RentItem {
  information: string;
  price: number;
}

export interface ApartmentData {
  title: string;
  type: string;
  description: string;
  rent: number;
  deposit?: number;
  keyMoney?: number;
  maintenanceFee?: number;
  area: number; 
  layout: string;
  bedrooms: number; 
  availableFrom: string | Date; 
  availableTo?: string | Date;
  propertyAddress: string;
  city?: string;
  prefecture?: string; 
  furnished: boolean;
  visaFriendly: boolean;
  petFriendly: boolean;
  noGuarantor: boolean;
  location: string;
  latitude?: number;
  longitude?: number;
  images?: File[];
  rentItems?: RentItem[];
  initialCostItems?: RentItem[];
  roomNumbers?: string[];
  propertyOwnerCompany?: string;
  existingImages?: string[];
  nearbyStations?: NearbyStation[];
  amenities?: string[];
  visaType?: string[];
  agentId?: string;
  agentName?: string;
  contactEmail?: string;
  contactPhone?: string;
  googleMapsUrl?: string;
  listingPurpose?: string;
  countryCode?: string;
  currency?: string;
  billingPeriod?: string;
  areaUnit?: string;
  region?: string;
  postalCode?: string;
  bathrooms?: number;
  maxGuests?: number;
  nearestStation?: string;
  roadAccess?: string; // optional but backend supports it
  additionalDetails?: string; // optional additional details about the property
  status?: 'active' | 'booking' | 'inactive' | 'draft' | 'rejected' | 'applied' | 'sold';
}

export type ApartmentUpdateData = Omit<Partial<ApartmentData>, 'images'> & {
  images?: string[];
};


export interface Company {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface NearbyStation {
  name: string;
  line: string;
  distanceKm: number;
  walkingMinutes: number;
}

export interface Apartment {
  _id: string;
  title: string;
  type: string;
  description: string;
  rent: number;
  deposit: number;
  keyMoney: number;
  maintenanceFee: number;
  area: number;
  layout: string;
  bedrooms: number;
  availableFrom: string;
  availableTo?: string;
  propertyAddress: string;
  city?: string;
  prefecture?: string;
  googleMapsUrl?: string;
  listingPurpose?: string;
  countryCode?: string;
  currency?: string;
  billingPeriod?: string;
  areaUnit?: string;
  region?: string;
  postalCode?: string;
  bathrooms?: number;
  maxGuests?: number;
  nearestStation?: string;
  roadAccess?: string;
  furnished: boolean;
  visaFriendly: boolean;
  petFriendly: boolean;
  noGuarantor: boolean;
  isFeatured: boolean;
  location: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  amenities: string[];
  rentItems: RentItem[];
  initialCostItems: RentItem[];
  company: Company | string;
  status: 'active' | 'booking' | 'inactive' | 'draft' | 'rejected' | 'applied' | 'sold';
  contactEmail?: string;
  contactPhone?: string;
  agentName?: string;
  visaType?: string;
  roomNumbers?: string[];
  propertyOwnerCompany?: string;
  existingImages?: string[];
  createdAt: string;
  updatedAt: string;
  nearbyStations?: NearbyStation[];
  additionalDetails?: string;
}

class ApartmentService {
  private normalizeImageUrl(url: string): string {
    return normalizeImageUrlShared(url);
  }

  private normalizeApartmentImages<T extends { images?: any }>(apartment: T): T {
    const imagesRaw = Array.isArray((apartment as any)?.images) ? ((apartment as any).images as any[]) : [];
    const images = imagesRaw
      .map((img) => {
        if (!img) return '';
        if (typeof img === 'string') return img;
        if (typeof img === 'object') {
          return (img.url || img.path || img.location || img.filename || '') as string;
        }
        return String(img);
      })
      .filter(Boolean);
    return {
      ...(apartment as any),
      images: images.map((img) => this.normalizeImageUrl(String(img))),
    };
  }

  private getAuthHeaders() {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Get all public apartments
  async getPublicApartments() {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments`);
      const payload = response.data;
      if (payload?.success && Array.isArray(payload?.data)) {
        return {
          ...payload,
          data: payload.data.map((a: any) => this.normalizeApartmentImages(a)),
        };
      }
      return payload;
    } catch (error) {
      // If backend/DB is down, return empty list so pages can render without crashing
      const status = (error as any)?.response?.status;
      if (status === 503) {
        return { success: true, data: [] };
      }
      console.error('Error fetching apartments:', error);
      throw error;
    }
  }

  // Get single apartment by ID
  async getApartmentById(id: string) {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments/${id}`);
      const payload = response.data;
      if (payload?.success && payload?.data) {
        return { ...payload, data: this.normalizeApartmentImages(payload.data) };
      }
      return payload;
    } catch (error) {
      console.error('Error fetching apartment:', error);
      throw error;
    }
  }

  // Create new apartment
  async createApartment(apartmentData: ApartmentData) {
    try {
      const formData = new FormData();
      
      // Required fields that must always be included
      const requiredFields = ['title', 'description', 'type', 'rent', 'layout', 'bedrooms', 'area', 'availableFrom', 'propertyAddress', 'location'];
      
      // Add text fields
      Object.keys(apartmentData).forEach(key => {
        if (
          key !== 'images' &&
          key !== 'rentItems' &&
          key !== 'initialCostItems' &&
          key !== 'roomNumbers' &&
          key !== 'nearbyStations' &&
          key !== 'visaType' &&
          key !== 'amenities'
        ) {
          const value = apartmentData[key as keyof ApartmentData];
          const isRequired = requiredFields.includes(key);
          
          // Always include required fields (even if empty), and include optional fields only if they have values
          if (isRequired || (value !== undefined && value !== null && value !== '')) {
            formData.append(key, String(value || ''));
            console.log(`📝 FormData - ${key}:`, value || '(empty but required)');
          }
        }
      });
      
      console.log('📝 FormData includes additionalDetails:', formData.has('additionalDetails'));
      console.log('📝 FormData includes description:', formData.has('description'));
      console.log('📝 FormData includes title:', formData.has('title'));

      // Add rentItems as JSON string
      formData.append('rentItems', JSON.stringify(apartmentData.rentItems || []));

      // Add initialCostItems as JSON string
      formData.append('initialCostItems', JSON.stringify(apartmentData.initialCostItems || []));

      // Add roomNumbers as JSON string
      formData.append('roomNumbers', JSON.stringify(apartmentData.roomNumbers || []));

      // Add nearbyStations as JSON string
      formData.append('nearbyStations', JSON.stringify(apartmentData.nearbyStations || []));

      // Add visaType as JSON string
      formData.append('visaType', JSON.stringify(apartmentData.visaType || []));

      // Add amenities as JSON string
      formData.append('amenities', JSON.stringify(apartmentData.amenities || []));

      // Add images
      if (apartmentData.images) {
        apartmentData.images.forEach((image, index) => {
          formData.append('images', image);
        });
      }

      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }

      const response = await axios.post(`${API_BASE_URL}/apartments`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Apartment created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error creating apartment:', error);
      if (error.response) {
        console.error('📋 Error response:', {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        });
        console.error('📋 Full error data:', JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  // Update apartment
  async updateApartment(id: string, apartmentData: ApartmentUpdateData) {
    try {
      const token = getAuthToken();
      if (!token) {
        const error: any = new Error('Authentication token not found. Please log in.');
        error.response = { status: 401, data: { message: 'Invalid or expired token' } };
        throw error;
      }

      const rawImages = (apartmentData as any).images;
      const hasFileImages = Array.isArray(rawImages) && rawImages.some((img: any) => img instanceof File);

      if (hasFileImages) {
        const formData = new FormData();
        const jsonFields = ['rentItems', 'initialCostItems', 'roomNumbers', 'nearbyStations', 'visaType', 'amenities', 'existingImages'];
        Object.entries(apartmentData as Record<string, any>).forEach(([key, value]) => {
          if (key === 'images' || value === undefined || value === null) return;
          if (jsonFields.includes(key)) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, String(value));
          }
        });
        rawImages.forEach((img: any) => {
          if (img instanceof File) {
            formData.append('images', img);
          }
        });
        const response = await axios.put(`${API_BASE_URL}/apartments/${id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      }

      const response = await axios.put(`${API_BASE_URL}/apartments/${id}`, apartmentData, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error: any) {
      console.error('Error updating apartment:', error);
      
      // Add more context for 401 errors
      if (error.response?.status === 401) {
        console.error('❌ 401 Unauthorized - Token may be invalid or expired');
        console.error('❌ Token check:', getAuthToken() ? 'Token exists in storage' : 'No token in storage');
      }
      
      throw error;
    }
  }

  // Delete apartment (soft delete)
  async deleteApartment(id: string) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/apartments/${id}`, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error deleting apartment:', error);
      throw error;
    }
  }

  // Upload new images for an existing apartment (admin/company)
  async uploadApartmentImages(id: string, files: File[]) {
    try {
      const token = getAuthToken();
      if (!token) {
        const error: any = new Error('Authentication token not found. Please log in.');
        error.response = { status: 401, data: { message: 'Invalid or expired token' } };
        throw error;
      }

      const formData = new FormData();
      files.forEach((file) => formData.append('images', file));

      try {
        const response = await axios.post(`${API_BASE_URL}/apartments/${id}/upload-images`, formData, {
          headers: {
            ...this.getAuthHeaders(),
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } catch (err: any) {
        // If production backend hasn't deployed the new endpoint yet, surface a clear message
        if (err?.response?.status === 404) {
          const error: any = new Error('Image upload endpoint is not deployed on the backend yet. Please redeploy backend and try again.');
          error.response = err.response;
          throw error;
        }
        throw err;
      }
    } catch (error) {
      console.error('Error uploading apartment images:', error);
      throw error;
    }
  }

  // Get featured apartments
  async getFeaturedApartments() {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments/featured`);
      return response.data;
    } catch (error) {
      console.error('Error fetching featured apartments:', error);
      throw error;
    }
  }

  // Mark apartment as featured
  async markAsFeatured(id: string) {
    try {
      const response = await axios.patch(`${API_BASE_URL}/apartments/${id}/feature`, {}, {
        headers: this.getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error marking apartment as featured:', error);
      throw error;
    }
  }

  // Get all apartments for admin (with company details)
  async getAllApartmentsForAdmin() {
    try {
      console.log('🔍 apartmentService: Calling /apartments/admin/all');
      const response = await axios.get(`${API_BASE_URL}/apartments/admin/all`, {
        headers: this.getAuthHeaders(),
      });
      console.log('📊 apartmentService: Response status:', response.status);
      console.log('📊 apartmentService: Response data:', {
        success: response.data?.success,
        dataLength: response.data?.data?.length || 0,
        hasData: !!response.data?.data
      });
      const payload = response.data;
      if (payload?.success && Array.isArray(payload?.data)) {
        return {
          ...payload,
          data: payload.data.map((a: any) => this.normalizeApartmentImages(a)),
        };
      }
      return payload;
    } catch (error: any) {
      console.error('❌ apartmentService: Error fetching all apartments for admin:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      throw error;
    }
  }

  // Get properties for the current company
  async getCompanyProperties() {
    try {
      const response = await axios.get(`${API_BASE_URL}/apartments/company/properties`, {
        headers: this.getAuthHeaders(),
      });
      const payload = response.data;
      if (payload?.success && Array.isArray(payload?.data)) {
        return {
          ...payload,
          data: payload.data.map((a: any) => this.normalizeApartmentImages(a)),
        };
      }
      return payload;
    } catch (error) {
      console.error('Error fetching company properties:', error);
      throw error;
    }
  }

  // Search apartments with filters
  async searchApartments(searchParams: any) {
    try {
      console.log('🔍 Searching apartments with params:', searchParams);
      
      // Convert search parameters to query string
      const queryParams = new URLSearchParams();
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value as string);
        }
      });
      
      const queryString = queryParams.toString();
      const url = queryString ? `${API_BASE_URL}/apartments/search?${queryString}` : `${API_BASE_URL}/apartments/search`;
      
      console.log('📡 Making request to:', url);
      
      const response = await axios.get(url);
      console.log('✅ Search response:', response.data);
      const payload = response.data;
      if (payload?.success && Array.isArray(payload?.data)) {
        return {
          ...payload,
          data: payload.data.map((a: any) => this.normalizeApartmentImages(a)),
        };
      }
      return payload;
    } catch (error) {
      console.error('❌ Error searching apartments:', error);
      throw error;
    }
  }

  // Submit property request to company dashboard
  async submitPropertyRequest(requestData: any) {
    try {
      console.log('📝 Submitting property request:', requestData);
      
      // Use the new homepage property request endpoint (no auth required)
      const response = await axios.post(`${API_BASE_URL}/homepage-property-requests`, requestData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('✅ Property request submitted successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error submitting property request:', error);
      throw error;
    }
  }

  // Get user's property requests
  async getUserPropertyRequests() {
    try {
      console.log('📋 Fetching user property requests');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/property-requests/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ User property requests fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching user property requests:', error);
      throw error;
    }
  }

  // Get user's homepage property requests
  async getUserHomepagePropertyRequests() {
    try {
      console.log('📋 Fetching user homepage property requests');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/homepage-property-requests/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ User homepage property requests fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching user homepage property requests:', error);
      throw error;
    }
  }

  // Delete user's own homepage property request
  async deleteUserHomepagePropertyRequest(requestId: string) {
    try {
      console.log('🗑️ Deleting user homepage property request:', requestId);
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      // Try user-specific endpoint first
      try {
        const response = await axios.delete(`${API_BASE_URL}/homepage-property-requests/user/${requestId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log('✅ Deleted from user endpoint:', response.data);
        return response.data;
      } catch (userEndpointError: any) {
        // If user endpoint doesn't exist (404), try the regular endpoint
        if (userEndpointError?.response?.status === 404) {
          console.log('⚠️ User endpoint not found, trying regular endpoint');
          const response = await axios.delete(`${API_BASE_URL}/homepage-property-requests/${requestId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          console.log('✅ Deleted from regular endpoint:', response.data);
          return response.data;
        }
        throw userEndpointError;
      }
    } catch (error) {
      console.error('❌ Error deleting user homepage property request:', error);
      throw error;
    }
  }

  // Get user's lent apartments (apartments owned by user)
  async getMyLentApartments() {
    try {
      console.log('🏠 Fetching user lent apartments');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/apartments/my-lent`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ User lent apartments fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching user lent apartments:', error);
      throw error;
    }
  }

  // Get all property requests (admin only)
  async getAllPropertyRequests() {
    try {
      console.log('📋 Fetching all property requests');
      
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in.');
      }
      
      const response = await axios.get(`${API_BASE_URL}/property-requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('✅ All property requests fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching all property requests:', error);
      throw error;
    }
  }
}

export default new ApartmentService();