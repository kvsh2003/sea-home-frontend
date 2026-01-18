import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Testimonial interface
export interface Testimonial {
  _id: string;
  text: string;
  author: {
    name: string;
    role: string;
    avatar?: string;
    location?: string;
  };
  rating: number;
  language: 'en' | 'ja';
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

// Testimonials service class
class TestimonialsService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token') || localStorage.getItem('seahome_user_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // Get all testimonials (public)
  async getAllTestimonials(language: string = 'en', limit: number = 3): Promise<Testimonial[]> {
    try {
      console.log('💬 Fetching testimonials...');
      
      const response = await axios.get(`${API_BASE_URL}/testimonials`, {
        params: {
          language,
          limit,
          featured: true,
          sort: '-createdAt'
        }
      });
      
      console.log('✅ Testimonials fetched successfully:', response.data);
      // Handle both array and object response formats
      if (Array.isArray(response.data)) {
        return response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        return response.data.data;
      } else if (response.data && response.data.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return [];
    } catch (error: any) {
      // Silently handle 404 errors (endpoint may not exist)
      if (error.response?.status !== 404) {
        console.error('❌ Error fetching testimonials:', error);
      }
      // Return empty array if API fails
      return [];
    }
  }

  // Get featured testimonials (public)
  async getFeaturedTestimonials(language: string = 'en', limit: number = 3): Promise<Testimonial[]> {
    try {
      console.log('⭐ Fetching featured testimonials...');
      
      const response = await axios.get(`${API_BASE_URL}/testimonials/featured`, {
        params: {
          language,
          limit,
          sort: '-createdAt'
        }
      });
      
      console.log('✅ Featured testimonials fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching featured testimonials:', error);
      // Return empty array if API fails
      return [];
    }
  }

  // Get testimonial by ID (public)
  async getTestimonialById(id: string): Promise<Testimonial | null> {
    try {
      console.log('💬 Fetching testimonial by ID:', id);
      
      const response = await axios.get(`${API_BASE_URL}/testimonials/${id}`);
      
      console.log('✅ Testimonial fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching testimonial:', error);
      return null;
    }
  }

  // Create testimonial (authenticated users)
  async createTestimonial(testimonialData: Partial<Testimonial>): Promise<Testimonial> {
    try {
      console.log('✍️ Creating testimonial...');
      
      const response = await axios.post(`${API_BASE_URL}/testimonials`, testimonialData, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Testimonial created successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error creating testimonial:', error);
      throw error;
    }
  }

  // Update testimonial (admin only)
  async updateTestimonial(id: string, testimonialData: Partial<Testimonial>): Promise<Testimonial> {
    try {
      console.log('✏️ Updating testimonial:', id);
      
      const response = await axios.put(`${API_BASE_URL}/testimonials/${id}`, testimonialData, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Testimonial updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error updating testimonial:', error);
      throw error;
    }
  }

  // Delete testimonial (admin only)
  async deleteTestimonial(id: string): Promise<void> {
    try {
      console.log('🗑️ Deleting testimonial:', id);
      
      await axios.delete(`${API_BASE_URL}/testimonials/${id}`, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Testimonial deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting testimonial:', error);
      throw error;
    }
  }

  // Get testimonials by language (public)
  async getTestimonialsByLanguage(language: string): Promise<Testimonial[]> {
    try {
      console.log('🌐 Fetching testimonials by language:', language);
      
      const response = await axios.get(`${API_BASE_URL}/testimonials/language/${language}`);
      
      console.log('✅ Language-specific testimonials fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching testimonials by language:', error);
      return [];
    }
  }
}

export default new TestimonialsService();








