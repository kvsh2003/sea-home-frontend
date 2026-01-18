import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Blog post interface
export interface BlogPost {
  _id?: string;
  id?: string;
  title: string;
  excerpt: string;
  content: string;
  author: {
    id?: string;
    name: string;
    avatar?: string;
    role: string;
  };
  category: string;
  tags: string[];
  status?: 'draft' | 'published' | 'archived' | 'scheduled';
  publishDate?: string;
  scheduledDate?: string;
  readTime?: number;
  views?: number;
  likes?: number;
  comments?: number;
  featured?: boolean;
  image?: string;
  media?: {
    featuredImage?: string;
    images?: string[];
  };
  language?: 'en' | 'ja' | 'zh' | 'ko' | 'ne' | 'my' | 'tl' | 'vi';
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    slug: string;
  };
  createdAt?: string;
  updatedAt?: string;
  template?: string;
  relatedPosts?: string[];
}

// Blog service class
class BlogService {
  private getAuthHeaders() {
    const token = localStorage.getItem('seahome_token') || localStorage.getItem('seahome_user_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // Get all blog posts (public - only published for non-admin users)
  async getAllBlogPosts(language: string = 'en', limit: number = 4): Promise<BlogPost[]> {
    try {
      console.log('📝 Fetching blog posts...');
      
      const response = await axios.get(`${API_BASE_URL}/blog-posts`, {
        params: {
          language,
          limit,
          sort: '-publishDate'
        },
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Blog posts fetched successfully:', response.data);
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
        console.error('❌ Error fetching blog posts:', error);
      }
      // Return empty array if API fails
      return [];
    }
  }

  // Get all blog posts for admin (all statuses)
  async getAllBlogPostsForAdmin(language?: string, limit?: number): Promise<any[]> {
    try {
      console.log('📝 Fetching all blog posts for admin...');
      console.log('📝 API_BASE_URL:', API_BASE_URL);
      console.log('📝 Auth headers:', this.getAuthHeaders());
      
      // Build query string manually to ensure correct format
      const queryParams = new URLSearchParams();
      queryParams.append('sort', '-createdAt');
      if (language) queryParams.append('language', language);
      if (limit) queryParams.append('limit', limit.toString());
      
      const url = `${API_BASE_URL}/blog-posts?${queryParams.toString()}`;
      console.log('📝 Request URL:', url);
      
      const response = await axios.get(url, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ All blog posts fetched successfully:', response.data);
      console.log('✅ Response status:', response.status);
      console.log('✅ Response headers:', response.headers);
      
      // Handle both response formats: { success: true, data: ... } or direct array
      const posts = Array.isArray(response.data) ? response.data : (response.data.data || []);
      console.log('✅ Parsed posts count:', posts.length);
      
      if (posts.length > 0) {
        console.log('✅ First post sample:', posts[0]);
      }
      
      return posts;
    } catch (error: any) {
      console.error('❌ Error fetching all blog posts:', error);
      console.error('❌ Error message:', error.message);
      console.error('❌ Error code:', error.code);
      console.error('❌ Error response status:', error.response?.status);
      console.error('❌ Error response data:', error.response?.data);
      console.error('❌ Error response headers:', error.response?.headers);
      console.error('❌ Full error object:', JSON.stringify(error, null, 2));
      
      // Don't silently fail - throw the error so the caller can handle it
      throw error;
    }
  }

  // Get featured blog posts (public)
  async getFeaturedBlogPosts(language: string = 'en', limit: number = 4): Promise<BlogPost[]> {
    try {
      console.log('⭐ Fetching featured blog posts...');
      
      const response = await axios.get(`${API_BASE_URL}/blog-posts/featured`, {
        params: {
          language,
          limit,
          status: 'published'
        }
      });
      
      console.log('✅ Featured blog posts fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching featured blog posts:', error);
      // Return empty array if API fails
      return [];
    }
  }

  // Get blog post by ID (public)
  async getBlogPostById(id: string): Promise<BlogPost | null> {
    try {
      console.log('📖 Fetching blog post by ID:', id);
      
      const response = await axios.get(`${API_BASE_URL}/blog-posts/${id}`);
      
      console.log('✅ Blog post fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching blog post:', error);
      return null;
    }
  }

  // Search blog posts (public)
  async searchBlogPosts(query: string, language: string = 'en', limit: number = 10): Promise<BlogPost[]> {
    try {
      console.log('🔍 Searching blog posts:', query);
      
      const response = await axios.get(`${API_BASE_URL}/blog-posts/search`, {
        params: {
          q: query,
          language,
          limit,
          status: 'published'
        }
      });
      
      console.log('✅ Blog search results:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error searching blog posts:', error);
      return [];
    }
  }

  // Get blog categories (public)
  async getBlogCategories(language: string = 'en'): Promise<string[]> {
    try {
      console.log('📂 Fetching blog categories...');
      
      const response = await axios.get(`${API_BASE_URL}/blog-posts/categories`, {
        params: { language }
      });
      
      console.log('✅ Blog categories fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching blog categories:', error);
      return [];
    }
  }

  // Create blog post (admin only)
  async createBlogPost(blogData: Partial<BlogPost>): Promise<BlogPost> {
    try {
      console.log('✍️ Creating blog post...');
      
      const response = await axios.post(`${API_BASE_URL}/blog-posts`, blogData, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Blog post created successfully:', response.data);
      // Handle both response formats: { success: true, data: ... } or direct data
      return response.data.data || response.data;
    } catch (error) {
      console.error('❌ Error creating blog post:', error);
      throw error;
    }
  }

  // Update blog post (admin only)
  async updateBlogPost(id: string, blogData: Partial<BlogPost>): Promise<BlogPost> {
    try {
      console.log('✏️ Updating blog post:', id);
      
      const response = await axios.put(`${API_BASE_URL}/blog-posts/${id}`, blogData, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Blog post updated successfully:', response.data);
      // Handle both response formats: { success: true, data: ... } or direct data
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Error updating blog post:', error);
      // Check if it's a network error (backend not available)
      const isNetworkError = error?.code === 'ERR_NETWORK' || 
                            error?.message?.includes('Network Error') || 
                            error?.message?.includes('Failed to fetch') ||
                            error?.message?.includes('ERR_CONNECTION_REFUSED') ||
                            !error?.response; // No response means network error
      
      if (isNetworkError) {
        // Throw a special error that can be caught and handled
        const networkError = new Error('Network Error');
        (networkError as any).isNetworkError = true;
        throw networkError;
      }
      // For other errors (400, 500, etc.), throw the original error
      throw error;
    }
  }

  // Delete blog post (admin only)
  async deleteBlogPost(id: string): Promise<void> {
    try {
      console.log('🗑️ Deleting blog post:', id);
      
      await axios.delete(`${API_BASE_URL}/blog-posts/${id}`, {
        headers: this.getAuthHeaders()
      });
      
      console.log('✅ Blog post deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting blog post:', error);
      throw error;
    }
  }

  // Upload blog post featured image
  async uploadBlogPostImage(file: File): Promise<string> {
    try {
      console.log('📷 Uploading blog post image:', file.name);
      
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await axios.post(`${API_BASE_URL}/blog-posts/upload-image`, formData, {
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      
      console.log('✅ Blog post image uploaded successfully:', response.data.data.url);
      return response.data.data.url;
    } catch (error: any) {
      console.error('❌ Error uploading blog post image:', error);
      throw error;
    }
  }
}

export default new BlogService();








