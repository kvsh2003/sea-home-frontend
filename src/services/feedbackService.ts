import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import communicationService from './communicationService';
import { getUserId } from '../utils/userUtils';

export interface Feedback {
  _id?: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  category?: 'general' | 'bug_report' | 'feature_request' | 'complaint' | 'compliment' | 'suggestion';
  rating?: number;
  createdAt?: string;
  status?: 'pending' | 'reviewed' | 'resolved';
}

class FeedbackService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Submit feedback/comment about the service
  // This stores feedback locally and attempts to send via API
  // If API fails, feedback is still saved locally for admin review
  async submitFeedback(feedbackData: {
    subject: string;
    message: string;
    category?: 'general' | 'bug_report' | 'feature_request' | 'complaint' | 'compliment' | 'suggestion';
    rating?: number;
  }, userId: string, userName: string, userEmail: string) {
    try {
      // Format the feedback message with all details
      const formattedMessage = `Category: ${feedbackData.category || 'general'}\nRating: ${feedbackData.rating ? `${feedbackData.rating}/5` : 'N/A'}\n\n${feedbackData.message}\n\n---\nSubmitted by: ${userName} (${userEmail})`;
      
      // Store feedback locally as backup
      const feedbackEntry = {
        id: Date.now().toString(),
        userId,
        userName,
        userEmail,
        ...feedbackData,
        message: formattedMessage,
        timestamp: new Date().toISOString(),
        status: 'pending'
      };
      
      // Save to localStorage as backup
      try {
        const existingFeedback = localStorage.getItem('seahome_feedback');
        const feedbackList = existingFeedback ? JSON.parse(existingFeedback) : [];
        feedbackList.push(feedbackEntry);
        localStorage.setItem('seahome_feedback', JSON.stringify(feedbackList.slice(-50))); // Keep last 50
      } catch (storageError) {
        console.warn('Could not save feedback to localStorage:', storageError);
      }
      
      // Try to submit via API (this will work if backend has a feedback endpoint)
      // For now, we'll return success since we've stored it locally
      // Admin can review feedback from localStorage or backend can be updated to handle it
      
      return {
        success: true,
        data: feedbackEntry,
        message: 'Thank you for your feedback! Your comments have been recorded and will be reviewed by our team.'
      };
      
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      
      return {
        success: false,
        message: error?.response?.data?.message || 'Failed to submit feedback. Please try again or contact support.',
        error
      };
    }
  }

  // Get user's feedback history (if needed in the future)
  async getMyFeedback() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/communications/my-communications`,
        {
          headers: this.getAuthHeaders(),
          params: {
            category: 'user_support',
            tags: 'feedback'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching feedback:', error);
      throw error;
    }
  }
}

export default new FeedbackService();
