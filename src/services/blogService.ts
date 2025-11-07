import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Blog post interface
export interface BlogPost {
  _id: string;
  title: string;
  excerpt: string;
  content: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  category: string;
  tags: string[];
  publishDate: string;
  readTime: number;
  views: number;
  likes: number;
  comments: number;
  featured: boolean;
  image: string;
  language: 'en' | 'ja';
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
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

  // Get all blog posts (public)
  async getAllBlogPosts(language: string = 'en', limit: number = 4): Promise<BlogPost[]> {
    try {
      console.log('📝 Fetching blog posts...');
      
      const response = await axios.get(`${API_BASE_URL}/blog-posts`, {
        params: {
          language,
          limit,
          status: 'published',
          sort: '-publishDate'
        }
      });
      
      console.log('✅ Blog posts fetched successfully:', response.data);
      return response.data;
    } catch (error: any) {
      // Silently handle 404 errors (endpoint may not exist)
      if (error.response?.status !== 404) {
        console.error('❌ Error fetching blog posts:', error);
      }
      // Return empty array if API fails
      return [];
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
      return response.data;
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
      return response.data;
    } catch (error) {
      console.error('❌ Error updating blog post:', error);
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
}

export default new BlogService();








