import axios, { AxiosResponse } from 'axios';
import { API_BASE_URL } from '../config/api';

export type WithdrawalMethod = 'bank' | 'paypal' | 'stripe' | 'crypto';
export type WithdrawalStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type WithdrawalReviewStatus = 'approved' | 'rejected' | 'completed';

export interface WithdrawalRequest {
  _id: string;
  user: string | { _id: string; name?: string; email?: string };
  amount: number;
  method: WithdrawalMethod;
  accountDetails: string;
  status: WithdrawalStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateWithdrawalInput {
  amount: number;
  method: WithdrawalMethod;
  accountDetails: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('seahome_token')}`,
});

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null) {
    if ('response' in error && typeof error.response === 'object' && error.response !== null) {
      const response = error.response;
      if ('data' in response && typeof response.data === 'object' && response.data !== null) {
        const data = response.data;
        if ('message' in data && typeof data.message === 'string') return data.message;
      }
    }
    if ('message' in error && typeof error.message === 'string') return error.message;
  }
  return fallback;
};

const requestData = async <T>(
  request: () => Promise<AxiosResponse<ApiResponse<T>>>,
  fallback: string
): Promise<T> => {
  try {
    const response = await request();
    if (!response.data.success || response.data.data === undefined) {
      throw new Error(response.data.message || fallback);
    }
    return response.data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, fallback));
  }
};

const withdrawalService = {
  createRequest: (input: CreateWithdrawalInput): Promise<WithdrawalRequest> =>
    requestData<WithdrawalRequest>(
      () => axios.post<ApiResponse<WithdrawalRequest>>(
        `${API_BASE_URL}/withdrawals`,
        input,
        { headers: getAuthHeaders() }
      ),
      'Unable to submit withdrawal request'
    ),

  getMyRequests: (): Promise<WithdrawalRequest[]> =>
    requestData<WithdrawalRequest[]>(
      () => axios.get<ApiResponse<WithdrawalRequest[]>>(
        `${API_BASE_URL}/withdrawals/my`,
        { headers: getAuthHeaders() }
      ),
      'Unable to load your withdrawal requests'
    ),

  getAdminRequests: (): Promise<WithdrawalRequest[]> =>
    requestData<WithdrawalRequest[]>(
      () => axios.get<ApiResponse<WithdrawalRequest[]>>(
        `${API_BASE_URL}/withdrawals/admin`,
        { headers: getAuthHeaders() }
      ),
      'Unable to load withdrawal requests'
    ),

  reviewRequest: (
    id: string,
    status: WithdrawalReviewStatus
  ): Promise<WithdrawalRequest> =>
    requestData<WithdrawalRequest>(
      () =>
        axios.patch<ApiResponse<WithdrawalRequest>>(
          `${API_BASE_URL}/withdrawals/${encodeURIComponent(id)}/review`,
          { status },
          { headers: getAuthHeaders() }
        ),
      'Unable to review withdrawal request'
    ),
};

export default withdrawalService;
