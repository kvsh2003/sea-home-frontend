import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export type FeedbackCategory =
  | 'general'
  | 'bug_report'
  | 'feature_request'
  | 'complaint'
  | 'compliment'
  | 'suggestion';

export interface FeedbackInput {
  subject: string;
  message: string;
  category?: FeedbackCategory;
  rating?: number;
}

export interface FeedbackRecord extends FeedbackInput {
  _id: string;
  category: FeedbackCategory;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface FeedbackResponse {
  success: boolean;
  data?: FeedbackRecord;
  message?: string;
}

export interface FeedbackListResponse {
  success: boolean;
  data: FeedbackRecord[];
  message?: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('seahome_token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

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

const feedbackService = {
  submitFeedback: async (feedback: FeedbackInput): Promise<FeedbackResponse> => {
    try {
      const response = await axios.post<FeedbackResponse>(
        `${API_BASE_URL}/feedback`,
        feedback,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error submitting feedback:', error);
      return {
        success: false,
        message: getErrorMessage(error, 'Failed to submit feedback. Please try again.'),
      };
    }
  },

  getMyFeedback: async (): Promise<FeedbackListResponse> => {
    try {
      const response = await axios.get<FeedbackListResponse>(
        `${API_BASE_URL}/feedback/my`,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching feedback:', error);
      return {
        success: false,
        data: [],
        message: getErrorMessage(error, 'Failed to load feedback. Please try again.'),
      };
    }
  },
};

export default feedbackService;
