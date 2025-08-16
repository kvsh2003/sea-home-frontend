import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('seahome_token');
};

// Set up axios with auth header
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApplicationFormData {
  apartmentId: string;
  personalInfo: {
    desiredMoveInDate: string;
    firstName: string;
    lastName: string;
    japaneseName?: string;
    dateOfBirth: string;
    age: number;
    maritalStatus: string;
    phone: string;
    email: string;
    currentAddress: string;
    currentHomeType: string;
    currentRent: number;
    howLongAtCurrentAddress: string;
    yearsInJapan: number;
    reasonForMoving: string;
    insuranceType: string;
    otherInsuranceType?: string;
  };
  employmentInfo: {
    occupation: string;
    companyName: string;
    companyPhone: string;
    companyAddress: string;
    industryCategory: string;
    otherIndustryCategory?: string;
    department: string;
    monthlySalary: number;
    yearlySalary: number;
    yearsAtCompany: number;
  };
  emergencyContactJapan: {
    name: string;
    japaneseName?: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
  emergencyContactHomeCountry: {
    name: string;
    japaneseName?: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
  documents: {
    residentCard: any[];
    schoolIdCard?: any[];
    passport: any[];
    bankBook: any[];
    salarySheets: any[];
  };
}

export interface ApplyApartment {
  id: string;
  customerName: string;
  customerEmail: string;
  apartmentTitle: string;
  apartmentLocation: string;
  applicationDate: string;
  status: string;
  rentAmount: number;
  moveInDate: string;
  documents: any;
  assignedAgent: string;
  propertyRequestId: string;
  customerId: string;
  // Detailed application form data - matches the actual form structure
  personalInfo?: {
    desiredMoveInDate: string;
    firstName: string;
    lastName: string;
    japaneseName?: string;
    dateOfBirth: string;
    age: number;
    maritalStatus: string;
    phone: string;
    email: string;
    currentAddress: string;
    currentHomeType: string;
    currentRent: number;
    howLongAtCurrentAddress: string;
    yearsInJapan: number;
    reasonForMoving: string;
    insuranceType: string;
    otherInsuranceType?: string;
  };
  employmentInfo?: {
    occupation: string;
    companyName: string;
    companyPhone: string;
    companyAddress: string;
    industryCategory: string;
    otherIndustryCategory?: string;
    department: string;
    monthlySalary: number;
    yearlySalary: number;
    yearsAtCompany: number;
  };
  emergencyContactJapan?: {
    name: string;
    japaneseName?: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
  emergencyContactHomeCountry?: {
    name: string;
    japaneseName?: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
}

// Submit application form
export const submitApplicationForm = async (formData: ApplicationFormData) => {
  try {
    console.log('🔍 Submitting application form:', formData);
    console.log('🔍 Form data keys:', Object.keys(formData));
    console.log('🔍 Personal info keys:', Object.keys(formData.personalInfo || {}));
    console.log('🔍 Employment info keys:', Object.keys(formData.employmentInfo || {}));
    
    // Updated to new backend endpoint
    const response = await api.post('/apartment-applications', formData);
    
    console.log('✅ Application submitted successfully:', response.data);
    
    return {
      success: true,
      message: 'Application submitted successfully',
      data: response.data.data
    };
  } catch (error: any) {
    console.error('❌ Error submitting application form:', error);
    console.error('❌ Error response:', error.response);
    console.error('❌ Error status:', error.response?.status);
    console.error('❌ Error data:', error.response?.data);
    
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Your session has expired. Please log in again.',
        requiresReauth: true
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to submit application form',
      error: error.response?.data?.error || error.message
    };
  }
};

// Get apply apartments data for admin dashboard
export const getApplyApartments = async () => {
  try {
    console.log('🔍 Fetching apply apartments data...');
    
    const response = await api.get('/property-requests/apply-apartments');
    
    console.log('✅ Apply apartments data fetched:', response.data);
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('❌ Error fetching apply apartments:', error);
    
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Your session has expired. Please log in again.',
        requiresReauth: true
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch apply apartments data',
      error: error.response?.data?.error || error.message
    };
  }
};

// Get a single application by ID
export const getApplicationById = async (applicationId: string) => {
  try {
    console.log('🔍 Fetching application by ID:', applicationId);
    
    const response = await api.get(`/property-requests/apply-apartments/${applicationId}`);
    
    console.log('✅ Application data fetched:', response.data);
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('❌ Error fetching application by ID:', error);
    
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Your session has expired. Please log in again.',
        requiresReauth: true
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch application data',
      error: error.response?.data?.error || error.message
    };
  }
};

export default {
  submitApplicationForm,
  getApplyApartments,
  getApplicationById
}; 