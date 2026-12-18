import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Create axios instance with admin token
const createAxiosInstance = () => {
  const token = localStorage.getItem('seahome_token');
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  });
};

// Types
export interface ApartmentApplication {
  _id: string;
  applicantName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber?: string;
  visaType: string;
  visaExpiryDate?: string;
  visaNumber?: string;
  hasJapaneseGuarantor: boolean;
  guarantorInfo?: {
    name: string;
    relationship: string;
    phone: string;
    address: string;
  };
  employmentStatus: string;
  companyName?: string;
  jobTitle?: string;
  workAddress?: string;
  monthlyIncome: number;
  employmentPeriod?: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
    address: string;
  };
  preferredLocation: string[];
  budgetRange: {
    min: number;
    max: number;
  };
  moveInDate: string;
  leaseDuration: string;
  roomType: string;
  petFriendly: boolean;
  furnished: boolean;
  additionalRequests?: string;
  previousRentalHistory?: string;
  numberOfOccupants: number;
  hasChildren: boolean;
  smokingStatus: string;
  documents: {
    identityDocument?: string;
    visaDocument?: string;
    incomeProof?: string;
    employmentCertificate?: string;
    bankStatement?: string;
    guarantorDocument?: string;
  };
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'withdrawn';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: {
    _id: string;
    name: string;
    email: string;
  };
  reviewNotes?: string;
  ipAddress?: string;
  userAgent?: string;
  referralSource?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationStats {
  totalApplications: number;
  pendingApplications: number;
  underReviewApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  monthlyStats: Array<{
    _id: { year: number; month: number };
    count: number;
  }>;
  topNationalities: Array<{
    _id: string;
    count: number;
  }>;
  avgProcessingTime: number;
}

export interface ApplicationFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Public Services
export const apartmentApplicationService = {
  // Submit application (public)
  submitApplication: async (data: any) => {
    // Auth required by backend for apartment applications
    const api = createAxiosInstance();
    const response = await api.post('/apartment-applications', data);
    return response.data;
  },

  // Get my applications (user)
  getMyApplications: async () => {
    const api = createAxiosInstance();
    try {
      const response = await api.get('/apartment-applications/me');
      return response.data;
    } catch (error: any) {
      const status = error?.response?.status;
      // If backend/DB is down, return empty list so user pages can render
      if (status === 503) {
        return { success: true, data: [] };
      }
      throw error;
    }
  },

  // Get company applications (company role)
  getCompanyApplications: async () => {
    const api = createAxiosInstance();
    const response = await api.get('/apartment-applications/company');
    return response.data;
  },

  // Update application (company owner, admin, or user)
  updateApplication: async (applicationId: string, data: any) => {
    const api = createAxiosInstance();
    const response = await api.put(`/apartment-applications/${applicationId}`, data);
    return response.data;
  },

  // Cancel my own application (user role)
  cancelMyApplication: async (applicationId: string) => {
    const api = createAxiosInstance();
    const response = await api.delete(`/apartment-applications/${applicationId}/cancel`);
    return response.data;
  }
};

// Admin Services
export const apartmentApplicationAdminService = {
  // Get all applications (admin only)
  getAllApplications: async (filters?: ApplicationFilters) => {
    const api = createAxiosInstance();
    const response = await api.get('/apartment-applications', { params: filters });
    return response.data;
  },

  // Get application by ID (admin only)
  getApplicationById: async (applicationId: string) => {
    const api = createAxiosInstance();
    const response = await api.get(`/apartment-applications/${applicationId}`);
    return response.data;
  },

  // Update application status (admin only)
  updateApplicationStatus: async (applicationId: string, status: string, reviewNotes?: string) => {
    const api = createAxiosInstance();
    const response = await api.put(`/apartment-applications/${applicationId}/status`, {
      status,
      reviewNotes
    });
    return response.data;
  },

  // Update application tracking stage (company or admin)
  updateApplicationTracking: async (
    applicationId: string, 
    trackingStage: string,
    movingDate?: string,
    contractStartDate?: string,
    managementCompanyStatus?: string,
    guaranteeCompanyStatus?: string,
    reviewNotes?: string
  ) => {
    const api = createAxiosInstance();
    const response = await api.put(`/apartment-applications/${applicationId}/tracking`, {
      trackingStage,
      movingDate,
      contractStartDate,
      managementCompanyStatus,
      guaranteeCompanyStatus,
      reviewNotes
    });
    return response.data;
  },

  // Delete application (admin only)
  deleteApplication: async (applicationId: string) => {
    const api = createAxiosInstance();
    const response = await api.delete(`/apartment-applications/${applicationId}`);
    return response.data;
  },

  // Get application statistics (admin only)
  getApplicationStats: async (): Promise<{ success: boolean; data: ApplicationStats }> => {
    const api = createAxiosInstance();
    const response = await api.get('/apartment-applications/stats');
    return response.data;
  }
};

// Constants
export const APPLICATION_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'orange' },
  { value: 'under_review', label: 'Under Review', color: 'blue' },
  { value: 'approved', label: 'Approved', color: 'green' },
  { value: 'rejected', label: 'Rejected', color: 'red' },
  { value: 'withdrawn', label: 'Withdrawn', color: 'gray' }
];

export const VISA_TYPES = [
  { value: 'tourist', label: 'Tourist Visa' },
  { value: 'student', label: 'Student Visa' },
  { value: 'work', label: 'Work Visa' },
  { value: 'spouse', label: 'Spouse Visa' },
  { value: 'permanent_resident', label: 'Permanent Resident' },
  { value: 'other', label: 'Other' }
];

export const EMPLOYMENT_STATUSES = [
  { value: 'employed', label: 'Employed' },
  { value: 'self-employed', label: 'Self-Employed' },
  { value: 'student', label: 'Student' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'other', label: 'Other' }
];

export const ROOM_TYPES = [
  { value: 'studio', label: 'Studio' },
  { value: '1K', label: '1K' },
  { value: '1DK', label: '1DK' },
  { value: '1LDK', label: '1LDK' },
  { value: '2K', label: '2K' },
  { value: '2DK', label: '2DK' },
  { value: '2LDK', label: '2LDK' },
  { value: '3K', label: '3K' },
  { value: '3DK', label: '3DK' },
  { value: '3LDK', label: '3LDK' },
  { value: 'other', label: 'Other' }
];

export const LEASE_DURATIONS = [
  { value: '6_months', label: '6 Months' },
  { value: '1_year', label: '1 Year' },
  { value: '2_years', label: '2 Years' },
  { value: 'flexible', label: 'Flexible' }
];

