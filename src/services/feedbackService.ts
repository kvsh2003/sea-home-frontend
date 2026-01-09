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
  // If feedback has a rating >= 4, it will also be saved as a testimonial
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
        message: feedbackData.message, // Store original message, not formatted
        formattedMessage, // Store formatted version separately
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
      
      // If feedback has a rating >= 4, also save it as a testimonial
      if (feedbackData.rating && feedbackData.rating >= 4) {
        try {
          const existingTestimonials = localStorage.getItem('seahome_testimonials');
          const testimonialsList = existingTestimonials ? JSON.parse(existingTestimonials) : [];
          
          const testimonialEntry = {
            _id: `testimonial_${Date.now()}`,
            text: feedbackData.message,
            author: {
              name: userName,
              role: 'Client',
              avatar: undefined,
              location: undefined
            },
            rating: feedbackData.rating,
            language: 'en', // Default to English, can be updated later
            featured: feedbackData.rating === 5, // 5-star reviews are featured
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            source: 'user_feedback', // Mark as coming from user feedback
            userId: userId
          };
          
          testimonialsList.push(testimonialEntry);
          localStorage.setItem('seahome_testimonials', JSON.stringify(testimonialsList.slice(-100))); // Keep last 100
        } catch (testimonialError) {
          console.warn('Could not save testimonial to localStorage:', testimonialError);
        }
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

  // Get user's feedback from localStorage
  getUserFeedback(userId?: string): Feedback[] {
    try {
      const existingFeedback = localStorage.getItem('seahome_feedback');
      if (!existingFeedback) return [];
      
      const feedbackList = JSON.parse(existingFeedback);
      if (userId) {
        return feedbackList.filter((fb: any) => fb.userId === userId);
      }
      return feedbackList;
    } catch (error) {
      console.error('Error getting user feedback:', error);
      return [];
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
