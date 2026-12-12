import { API_BASE_URL } from '../config/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('seahome_token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export interface CompanyApplication {
  _id: string;
  name: string;
  description?: string;
  phone?: string;
  address?: string;
  website?: string;
  logo?: string;
  user: {
    _id: string;
    email: string;
    role: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  businessType?: string;
  contactPerson?: string;
  email?: string;
  prefecture?: string;
  city?: string;
  yearsInBusiness?: number;
  numberOfProperties?: string;
  licenseNumber?: string;
  motivation?: string;
  additionalInfo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyRequestInput {
  companyName: string;
  businessType: string;
  contactPerson: string;
  phoneNumber: string;
  email: string;
  address: string;
  yearsInBusiness: string | number;
  numberOfProperties: string | number;
  motivation: string;
  additionalInfo?: string;
}

export type CompanyRequestResponse =
  | {
      success: true;
      data: {
        _id: string;
        name: string;
        status: 'pending' | 'approved' | 'rejected';
      };
      message: string;
    }
  | { success: false; message: string };

const companyService = {
  requestCompanyRole: async (
    input: CompanyRequestInput
  ): Promise<CompanyRequestResponse> => {
    const response = await fetch(`${API_BASE_URL}/companies/request`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        name: input.companyName,
        businessType: input.businessType,
        contactPerson: input.contactPerson,
        phone: input.phoneNumber,
        email: input.email,
        address: input.address,
        yearsInBusiness: Number(input.yearsInBusiness),
        numberOfProperties: input.numberOfProperties,
        motivation: input.motivation,
        additionalInfo: input.additionalInfo,
      }),
    });

    const result = await response.json();
    if (!response.ok || result?.success !== true) {
      return {
        success: false,
        message: result?.message || 'Unable to submit company application.',
      };
    }

    const company = result.data;
    if (
      typeof company?._id !== 'string' ||
      typeof company?.name !== 'string' ||
      !['pending', 'approved', 'rejected'].includes(company?.status)
    ) {
      return {
        success: false,
        message: 'The server returned an invalid company application.',
      };
    }

    return {
      success: true,
      data: {
        _id: company._id,
        name: company.name,
        status: company.status,
      },
      message: result.message || 'Company application submitted for review.',
    };
  },

  // Get all company applications (admin only)
  getAllCompanies: async (): Promise<{ success: boolean; data: CompanyApplication[] }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/companies`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to fetch companies');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching companies:', error);
      return { success: false, data: [] };
    }
  },

  // Approve company
  approveCompany: async (companyId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/companies/${companyId}/approve`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to approve company');
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Error approving company:', error);
      return { success: false, message: error.message || 'Failed to approve company' };
    }
  },

  // Reject company
  rejectCompany: async (companyId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/companies/${companyId}/reject`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reject company');
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Error rejecting company:', error);
      return { success: false, message: error.message || 'Failed to reject company' };
    }
  }
};

export default companyService;
