import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Layout,
  Menu,
  Typography,
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Upload,
  Switch,
  Tabs,
  Row,
  Col,
  Statistic,
  Progress,
  Avatar,
  Badge,
  Tooltip,
  Popconfirm,
  message,
  Divider,
  List,
  Calendar,
  Dropdown,
  Menu as MenuComponent,
  Image
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CalendarOutlined,
  UserOutlined,
  FileTextOutlined,
  PictureOutlined,
  SettingOutlined,
  BarChartOutlined,
  UploadOutlined,
  SaveOutlined,
  SendOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  StopOutlined,
  StarOutlined,
  ShareAltOutlined,
  CommentOutlined,
  LikeOutlined,
  BookOutlined,
  GlobalOutlined,
  TranslationOutlined,
  RobotOutlined,
  ScheduleOutlined,
  MoreOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  ImportOutlined,
  ExportOutlined,
  ArrowLeftOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

// Interfaces
interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    role: string;
  };
  category: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived' | 'scheduled';
  publishDate: string;
  scheduledDate?: string;
  featured: boolean;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    slug: string;
  };
  media: {
    featuredImage: string;
    images: string[];
  };
  analytics: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
  };
  createdAt: string;
  updatedAt: string;
  language: 'en' | 'ja';
  template: string;
  relatedPosts: string[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  postCount: number;
  color: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  postCount: number;
  color: string;
}

interface Author {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'admin' | 'editor' | 'author';
  bio: string;
  socialLinks: {
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  postCount: number;
  joinDate: string;
}

interface MediaFile {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'document';
  size: number;
  altText: string;
  caption: string;
  uploadedBy: string;
  uploadedAt: string;
  usageCount: number;
}

const NewsBlogDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedMenu, setSelectedMenu] = useState('overview');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);
  const [postForm] = Form.useForm();
  const [scheduledDate, setScheduledDate] = useState<dayjs.Dayjs | null>(null);
  const [featuredImage, setFeaturedImage] = useState<string | null>(null);
  const [featuredImageFileList, setFeaturedImageFileList] = useState<any[]>([]);
  const [newsSearchQuery, setNewsSearchQuery] = useState('');
  const [newsStatusFilter, setNewsStatusFilter] = useState<string>('all');
  const [newsDateFilter, setNewsDateFilter] = useState<string>('all');

  // Default apartment-related categories
  const defaultCategories: Category[] = [
    { id: '1', name: 'News', slug: 'news', description: 'Latest news and updates', postCount: 0, color: '#ff4d4f' },
    { id: '2', name: 'Apartment Living', slug: 'apartment-living', description: 'Tips and guides for apartment living', postCount: 0, color: '#1890ff' },
    { id: '3', name: 'Rental Tips', slug: 'rental-tips', description: 'Helpful tips for renting apartments', postCount: 0, color: '#52c41a' },
    { id: '4', name: 'Property Guides', slug: 'property-guides', description: 'Comprehensive guides about properties', postCount: 0, color: '#faad14' },
    { id: '5', name: 'Neighborhood Guides', slug: 'neighborhood-guides', description: 'Information about different neighborhoods', postCount: 0, color: '#f5222d' },
    { id: '6', name: 'Moving Tips', slug: 'moving-tips', description: 'Tips for moving to Japan', postCount: 0, color: '#722ed1' },
    { id: '7', name: 'Furniture & Interior', slug: 'furniture-interior', description: 'Furniture and interior design ideas', postCount: 0, color: '#13c2c2' },
    { id: '8', name: 'Legal & Contracts', slug: 'legal-contracts', description: 'Legal information and contract guides', postCount: 0, color: '#eb2f96' },
    { id: '9', name: 'Utilities & Services', slug: 'utilities-services', description: 'Information about utilities and services', postCount: 0, color: '#fa8c16' }
  ];

  // Default apartment-related tags
  const defaultTags: Tag[] = [
    { id: '1', name: 'Tokyo', slug: 'tokyo', postCount: 0, color: '#1890ff' },
    { id: '2', name: 'Osaka', slug: 'osaka', postCount: 0, color: '#52c41a' },
    { id: '3', name: 'Kyoto', slug: 'kyoto', postCount: 0, color: '#faad14' },
    { id: '4', name: 'Yokohama', slug: 'yokohama', postCount: 0, color: '#f5222d' },
    { id: '5', name: 'Studio', slug: 'studio', postCount: 0, color: '#722ed1' },
    { id: '6', name: '1K', slug: '1k', postCount: 0, color: '#13c2c2' },
    { id: '7', name: '1DK', slug: '1dk', postCount: 0, color: '#eb2f96' },
    { id: '8', name: '1LDK', slug: '1ldk', postCount: 0, color: '#fa8c16' },
    { id: '9', name: '2LDK', slug: '2ldk', postCount: 0, color: '#1890ff' },
    { id: '10', name: '3LDK', slug: '3ldk', postCount: 0, color: '#52c41a' },
    { id: '11', name: 'Pet-Friendly', slug: 'pet-friendly', postCount: 0, color: '#faad14' },
    { id: '12', name: 'Furnished', slug: 'furnished', postCount: 0, color: '#f5222d' },
    { id: '13', name: 'Unfurnished', slug: 'unfurnished', postCount: 0, color: '#722ed1' },
    { id: '14', name: 'Near Station', slug: 'near-station', postCount: 0, color: '#13c2c2' },
    { id: '15', name: 'Balcony', slug: 'balcony', postCount: 0, color: '#eb2f96' },
    { id: '16', name: 'Parking', slug: 'parking', postCount: 0, color: '#fa8c16' },
    { id: '17', name: 'Elevator', slug: 'elevator', postCount: 0, color: '#1890ff' },
    { id: '18', name: 'Air Conditioning', slug: 'air-conditioning', postCount: 0, color: '#52c41a' },
    { id: '19', name: 'Washing Machine', slug: 'washing-machine', postCount: 0, color: '#faad14' },
    { id: '20', name: 'Internet Ready', slug: 'internet-ready', postCount: 0, color: '#f5222d' }
  ];

  // Load posts from MongoDB on mount
  useEffect(() => {
    const loadPostsFromMongoDB = async () => {
      try {
        const blogService = (await import('../services/blogService')).default;
        const allPosts = await blogService.getAllBlogPostsForAdmin(); // Get all posts (all statuses)
        console.log('📝 Loaded posts from MongoDB:', allPosts.length);
        
        // Convert MongoDB format to local format
        const convertedPosts: BlogPost[] = allPosts.map((post: any) => ({
          id: post._id || post.id,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          author: {
            id: post.author?.id || '',
            name: post.author?.name || 'Admin',
            avatar: post.author?.avatar || '',
            role: post.author?.role || 'admin'
          },
          category: post.category,
          tags: post.tags || [],
          status: post.status || 'draft',
          publishDate: post.publishDate || post.createdAt,
          scheduledDate: post.scheduledDate,
          featured: post.featured || false,
          seo: post.seo || {
            metaTitle: post.title,
            metaDescription: post.excerpt,
            keywords: [],
            slug: post.seo?.slug || post.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled'
          },
          media: {
            featuredImage: post.media?.featuredImage || post.image || '',
            images: post.media?.images || []
          },
          analytics: {
            views: post.analytics?.views || post.views || 0,
            likes: post.analytics?.likes || post.likes || 0,
            comments: post.analytics?.comments || post.comments || 0,
            shares: post.analytics?.shares || 0
          },
          createdAt: post.createdAt,
          updatedAt: post.updatedAt,
          language: post.language || 'en',
          template: post.template || 'default',
          relatedPosts: post.relatedPosts || []
        }));
        
        setPosts(convertedPosts);
      } catch (error) {
        console.error('Error loading posts from MongoDB:', error);
        setPosts([]);
      }
    };
    
    loadPostsFromMongoDB();
    
    // Initialize with default categories and tags
    setCategories(defaultCategories);
    setTags(defaultTags);
    setAuthors([]);
    setMediaFiles([]);
  }, []);

  const menuItems = [
    {
      key: 'overview',
      icon: <BarChartOutlined />,
      label: 'Overview'
    },
    {
      key: 'posts',
      icon: <FileTextOutlined />,
      label: 'Posts'
    },
    {
      key: 'categories',
      icon: <BookOutlined />,
      label: 'Categories'
    },
    {
      key: 'tags',
      icon: <Tag />,
      label: 'News'
    },
    {
      key: 'media',
      icon: <PictureOutlined />,
      label: 'Media Library'
    },
    {
      key: 'authors',
      icon: <UserOutlined />,
      label: 'Authors'
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics'
    },
    {
      key: 'calendar',
      icon: <CalendarOutlined />,
      label: 'Content Calendar'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'green';
      case 'draft': return 'orange';
      case 'scheduled': return 'blue';
      case 'archived': return 'red';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published': return <CheckCircleOutlined />;
      case 'draft': return <ClockCircleOutlined />;
      case 'scheduled': return <ScheduleOutlined />;
      case 'archived': return <StopOutlined />;
      default: return <ClockCircleOutlined />;
    }
  };

  const handleCreatePost = () => {
    setEditingPost(null);
    postForm.resetFields();
    setScheduledDate(null);
    setFeaturedImage(null);
    setFeaturedImageFileList([]);
    setModalVisible(true);
  };

  const createNewPost = (values: any, status: 'draft' | 'published' | 'scheduled', scheduledDate?: dayjs.Dayjs): BlogPost => {
    const postId = `post_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    const now = new Date().toISOString();
    
    // Find category name
    const selectedCategory = categories.find(cat => cat.id === values.category);
    const categoryName = selectedCategory?.name || values.category || 'Uncategorized';
    
    // Parse tags
    const tagsArray = Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []);
    
    // Parse keywords
    const keywordsArray = values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [];
    
    const newPost: BlogPost = {
      id: postId,
      title: values.title || 'Untitled Post',
      content: values.content || '',
      excerpt: values.excerpt || '',
      author: {
        id: 'current_user',
        name: values.authorName || 'Admin',
        avatar: '',
        role: 'admin'
      },
      category: categoryName,
      tags: tagsArray,
      status: status,
      publishDate: status === 'published' ? now : (scheduledDate ? scheduledDate.toISOString() : ''),
      scheduledDate: scheduledDate ? scheduledDate.toISOString() : undefined,
      featured: values.featured || false,
      seo: {
        metaTitle: values.metaTitle || values.title || '',
        metaDescription: values.metaDescription || values.excerpt || '',
        keywords: keywordsArray,
        slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
      },
      media: {
        featuredImage: featuredImage || '',
        images: []
      },
      analytics: {
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0
      },
      createdAt: now,
      updatedAt: now,
      language: values.language || 'en',
      template: 'default',
      relatedPosts: []
    };
    
    return newPost;
  };

  // Reload posts from MongoDB
  const reloadPostsFromMongoDB = async () => {
    try {
      console.log('🔄 Starting reloadPostsFromMongoDB...');
      const blogService = (await import('../services/blogService')).default;
      const allPosts = await blogService.getAllBlogPostsForAdmin(); // Get all posts (all statuses)
      console.log('📝 Reloaded posts from MongoDB:', allPosts.length);
      console.log('📝 Posts data:', allPosts);
      
      if (!Array.isArray(allPosts)) {
        console.error('❌ Invalid response format from API:', allPosts);
        console.error('❌ Response type:', typeof allPosts);
        console.error('❌ Response value:', allPosts);
        message.error('Failed to reload posts: Invalid response from server');
        return;
      }
      
      // Convert MongoDB format to local format
      const convertedPosts: BlogPost[] = allPosts.map((post: any) => ({
        id: post._id || post.id,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        author: {
          id: post.author?.id || '',
          name: post.author?.name || 'Admin',
          avatar: post.author?.avatar || '',
          role: post.author?.role || 'admin'
        },
        category: post.category,
        tags: post.tags || [],
        status: post.status || 'draft',
        publishDate: post.publishDate || post.createdAt,
        scheduledDate: post.scheduledDate,
        featured: post.featured || false,
        seo: post.seo || {
          metaTitle: post.title,
          metaDescription: post.excerpt,
          keywords: [],
          slug: post.seo?.slug || post.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled'
        },
        media: {
          featuredImage: post.media?.featuredImage || post.image || '',
          images: post.media?.images || []
        },
        analytics: {
          views: post.analytics?.views || post.views || 0,
          likes: post.analytics?.likes || post.likes || 0,
          comments: post.analytics?.comments || post.comments || 0,
          shares: post.analytics?.shares || 0
        },
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        language: post.language || 'en',
        template: post.template || 'default',
        relatedPosts: post.relatedPosts || []
      }));
      
      console.log('✅ Converted posts:', convertedPosts.length);
      setPosts(convertedPosts);
      console.log('✅ Posts state updated successfully');
    } catch (error: any) {
      console.error('❌ Error reloading posts from MongoDB:', error);
      console.error('❌ Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      });
      
      // Show user-friendly error message
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      const errorStatus = error.response?.status;
      
      if (errorStatus === 401) {
        message.error('Authentication failed. Please log in again.');
      } else if (errorStatus === 403) {
        message.error('You do not have permission to view posts.');
      } else if (errorStatus === 500) {
        message.error('Server error. Please try again later or contact support.');
      } else if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        message.error('Network error. Please check your connection and try again.');
      } else {
        message.error(`Failed to reload posts: ${errorMessage}`);
      }
    }
  };

  const handleSaveDraft = async (values: any) => {
    try {
      // Check if we're editing an existing post
      if (editingPost) {
        // Check if post has MongoDB ID (24 character hex string) or is local-only
        const isMongoDBId = /^[0-9a-fA-F]{24}$/.test(editingPost.id);
        const postIdToUpdate = isMongoDBId ? editingPost.id : null;
        
        // Update existing post in MongoDB if it has a MongoDB ID
        if (postIdToUpdate) {
          try {
            const blogService = (await import('../services/blogService')).default;
            const postData: Partial<import('../services/blogService').BlogPost> = {
              title: values.title || 'Untitled Post',
              excerpt: values.excerpt || '',
              content: values.content || '',
              author: {
                name: values.authorName || editingPost?.author?.name || 'Admin',
                role: editingPost?.author?.role || 'admin',
                avatar: editingPost?.author?.avatar || '',
                ...(editingPost?.author?.id && { id: editingPost.author.id })
              },
              category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
              tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
              status: 'draft',
              featured: values.featured || false,
              seo: {
                metaTitle: values.metaTitle || values.title || '',
                metaDescription: values.metaDescription || values.excerpt || '',
                keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
                slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
              },
              media: {
                featuredImage: featuredImage || '',
                images: []
              },
              language: values.language || 'en',
              template: 'default'
            };
            
            const updatedPost = await blogService.updateBlogPost(postIdToUpdate, postData);
            console.log('✅ Draft updated in MongoDB:', updatedPost);
            
            // Update local state
            const updatedPosts: BlogPost[] = posts.map(p => {
              if (p.id === editingPost.id) {
                const updatedSeo = postData.seo || p.seo;
                return {
                  ...p,
                  title: postData.title || p.title,
                  excerpt: postData.excerpt || p.excerpt,
                  content: postData.content || p.content,
                  author: {
                    id: editingPost.author.id,
                    name: postData.author?.name || p.author.name,
                    avatar: postData.author?.avatar || p.author.avatar,
                    role: postData.author?.role || p.author.role
                  },
                  category: postData.category || p.category,
                  tags: postData.tags || p.tags,
                  status: 'draft',
                  featured: postData.featured ?? p.featured,
                  seo: {
                    metaTitle: updatedSeo?.metaTitle || p.seo.metaTitle,
                    metaDescription: updatedSeo?.metaDescription || p.seo.metaDescription,
                    keywords: updatedSeo?.keywords || p.seo.keywords,
                    slug: updatedSeo?.slug || p.seo.slug
                  },
                  media: {
                    featuredImage: postData.media?.featuredImage || p.media.featuredImage,
                    images: postData.media?.images || p.media.images
                  },
                  language: (postData.language || p.language) as 'en' | 'ja',
                  updatedAt: new Date().toISOString()
                };
              }
              return p;
            });
            setPosts(updatedPosts);
            await reloadPostsFromMongoDB(); // Reload from MongoDB
            
            message.success('Draft updated successfully and saved to database!');
            setModalVisible(false);
            setEditingPost(null);
            postForm.resetFields();
            setScheduledDate(null);
            setFeaturedImage(null);
            setFeaturedImageFileList([]);
            return;
          } catch (apiError: any) {
            console.error('❌ Error updating draft in MongoDB:', apiError);
            // Check if it's a network error (backend not available)
            const isNetworkError = apiError?.isNetworkError === true ||
                                   apiError?.code === 'ERR_NETWORK' ||
                                   apiError?.message?.includes('Network Error') || 
                                   apiError?.message?.includes('Failed to fetch') ||
                                   apiError?.message?.includes('ERR_CONNECTION_REFUSED') ||
                                   !apiError?.response; // No response means network error
            
            // Update local state even if API fails
            if (editingPost) {
              const postData = {
                title: values.title || 'Untitled Post',
                excerpt: values.excerpt || '',
                content: values.content || '',
                author: {
                  id: editingPost.author.id,
                  name: values.authorName || editingPost.author.name || 'Admin',
                  avatar: editingPost.author.avatar || '',
                  role: editingPost.author.role || 'admin'
                },
                category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
                tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
                status: 'draft' as const,
                featured: values.featured || false,
                seo: {
                  metaTitle: values.metaTitle || values.title || '',
                  metaDescription: values.metaDescription || values.excerpt || '',
                  keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
                  slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
                },
                media: {
                  featuredImage: featuredImage || editingPost.media.featuredImage || '',
                  images: []
                },
                updatedAt: new Date().toISOString()
              };
              
              const updatedPosts = posts.map(p => p.id === editingPost.id ? {
                ...p,
                ...postData
              } : p);
              setPosts(updatedPosts);
              await reloadPostsFromMongoDB(); // Reload from MongoDB
              
              if (isNetworkError) {
                message.success('Post updated locally. Backend is not available.');
              } else {
                // Backend is available but returned an error
                message.warning('Failed to update in database: ' + (apiError.response?.data?.message || apiError.message || 'Unknown error'));
              }
              
              setModalVisible(false);
              setEditingPost(null);
              postForm.resetFields();
              setScheduledDate(null);
              setFeaturedImage(null);
              setFeaturedImageFileList([]);
              return;
            }
          }
        }
        
        // If post doesn't have MongoDB ID, update locally only
        if (!postIdToUpdate && editingPost) {
          const postData = {
            title: values.title || 'Untitled Post',
            excerpt: values.excerpt || '',
            content: values.content || '',
            author: {
              id: editingPost.author.id,
              name: values.authorName || editingPost.author.name || 'Admin',
              avatar: editingPost.author.avatar || '',
              role: editingPost.author.role || 'admin'
            },
            category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
            tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
            status: 'draft' as const,
            featured: values.featured || false,
            seo: {
              metaTitle: values.metaTitle || values.title || '',
              metaDescription: values.metaDescription || values.excerpt || '',
              keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
              slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
            },
            media: {
              featuredImage: featuredImage || editingPost.media.featuredImage || '',
              images: []
            },
            updatedAt: new Date().toISOString()
          };
          
          const updatedPosts = posts.map(p => p.id === editingPost.id ? {
            ...p,
            ...postData
          } : p);
          setPosts(updatedPosts);
          // Note: Post not saved to MongoDB yet, only local state updated
          
          message.success('Draft updated locally (post not yet saved to database).');
          setModalVisible(false);
          setEditingPost(null);
          postForm.resetFields();
          setScheduledDate(null);
          setFeaturedImage(null);
          setFeaturedImageFileList([]);
          return;
        }
      }
      
      // Create new post (only if not editing)
      if (!editingPost) {
        // Prepare data for API
        const postData: Partial<import('../services/blogService').BlogPost> & { authorName?: string } = {
          title: values.title || 'Untitled Post',
          excerpt: values.excerpt || '',
          content: values.content || '',
          authorName: values.authorName || 'Admin',
          category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
          tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
          status: 'draft',
          featured: values.featured || false,
          seo: {
            metaTitle: values.metaTitle || values.title || '',
            metaDescription: values.metaDescription || values.excerpt || '',
            keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
            slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
          },
          media: {
            featuredImage: featuredImage || '',
            images: []
          },
          language: values.language || 'en',
          template: 'default'
        };

        // Save to MongoDB via API
        try {
          const blogService = (await import('../services/blogService')).default;
          const savedPost = await blogService.createBlogPost(postData);
          console.log('✅ Draft saved to MongoDB:', savedPost);
          
          // Wait a bit to ensure database has committed the transaction
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Reload from MongoDB to get the actual saved post with all fields
          await reloadPostsFromMongoDB();
        
        message.success('Draft saved successfully and saved to database!');
        } catch (apiError: any) {
          console.error('❌ Error saving draft to MongoDB:', apiError);
          // Fallback to local storage only
          const newPost = createNewPost(values, 'draft');
        const updatedPosts = [newPost, ...posts];
        setPosts(updatedPosts);
        // Note: Post not saved to MongoDB, only local state updated
        message.warning('Draft saved locally. Failed to save to database: ' + (apiError.response?.data?.message || apiError.message));
        }
        
        setModalVisible(false);
        setEditingPost(null);
        postForm.resetFields();
        setScheduledDate(null);
        setFeaturedImage(null);
        setFeaturedImageFileList([]);
      }
    } catch (error: any) {
      console.error('❌ Error saving draft:', error);
      message.error('Failed to save draft: ' + (error.message || 'Unknown error'));
    }
  };

  const handleSchedule = async (values: any) => {
    try {
      if (!scheduledDate) {
        message.warning('Please select a scheduled date');
        return;
      }
      
      // Check if we're editing an existing post
      if (editingPost) {
        // Check if post has MongoDB ID (24 character hex string) or is local-only
        const isMongoDBId = /^[0-9a-fA-F]{24}$/.test(editingPost.id);
        const postIdToUpdate = isMongoDBId ? editingPost.id : null;
        
        // Update existing post in MongoDB if it has a MongoDB ID
        if (postIdToUpdate) {
          try {
            const blogService = (await import('../services/blogService')).default;
            const postData: Partial<import('../services/blogService').BlogPost> & { authorName?: string } = {
              title: values.title || 'Untitled Post',
              excerpt: values.excerpt || '',
              content: values.content || '',
              authorName: values.authorName || editingPost?.author?.name || 'Admin',
              category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
              tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
              status: 'scheduled',
              scheduledDate: scheduledDate.toISOString(),
              featured: values.featured || false,
              seo: {
                metaTitle: values.metaTitle || values.title || '',
                metaDescription: values.metaDescription || values.excerpt || '',
                keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
                slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
              },
              media: {
                featuredImage: featuredImage || '',
                images: []
              },
              language: values.language || 'en',
              template: 'default'
            };
            
            const updatedPost = await blogService.updateBlogPost(postIdToUpdate, postData);
            console.log('✅ Scheduled post updated in MongoDB:', updatedPost);
            
            // Update local state
            const updatedPosts: BlogPost[] = posts.map(p => {
              if (p.id === editingPost.id) {
                const updatedSeo = postData.seo || p.seo;
                return {
                  ...p,
                  title: postData.title || p.title,
                  excerpt: postData.excerpt || p.excerpt,
                  content: postData.content || p.content,
                  author: {
                    id: editingPost.author.id,
                    name: (postData as any).authorName || p.author.name,
                    avatar: p.author.avatar,
                    role: p.author.role
                  },
                  category: postData.category || p.category,
                  tags: postData.tags || p.tags,
                  status: 'scheduled',
                  scheduledDate: scheduledDate.toISOString(),
                  featured: postData.featured ?? p.featured,
                  seo: {
                    metaTitle: updatedSeo?.metaTitle || p.seo.metaTitle,
                    metaDescription: updatedSeo?.metaDescription || p.seo.metaDescription,
                    keywords: updatedSeo?.keywords || p.seo.keywords,
                    slug: updatedSeo?.slug || p.seo.slug
                  },
                  media: {
                    featuredImage: postData.media?.featuredImage || p.media.featuredImage,
                    images: postData.media?.images || p.media.images
                  },
                  language: (postData.language || p.language) as 'en' | 'ja',
                  updatedAt: new Date().toISOString()
                };
              }
              return p;
            });
            setPosts(updatedPosts);
            await reloadPostsFromMongoDB(); // Reload from MongoDB
            
            message.success(`Post scheduled for ${scheduledDate.format('YYYY-MM-DD HH:mm')} and updated in database!`);
            setModalVisible(false);
            setEditingPost(null);
            postForm.resetFields();
            setScheduledDate(null);
            setFeaturedImage(null);
            setFeaturedImageFileList([]);
            return;
          } catch (apiError: any) {
            console.error('❌ Error updating scheduled post in MongoDB:', apiError);
            // Check if it's a network error (backend not available)
            const isNetworkError = apiError?.isNetworkError === true ||
                                   apiError?.code === 'ERR_NETWORK' ||
                                   apiError?.message?.includes('Network Error') || 
                                   apiError?.message?.includes('Failed to fetch') ||
                                   apiError?.message?.includes('ERR_CONNECTION_REFUSED') ||
                                   !apiError?.response; // No response means network error
            
            // Update local state even if API fails
            if (editingPost && scheduledDate) {
              const postData = {
                title: values.title || 'Untitled Post',
                excerpt: values.excerpt || '',
                content: values.content || '',
                author: {
                  id: editingPost.author.id,
                  name: values.authorName || editingPost.author.name || 'Admin',
                  avatar: editingPost.author.avatar || '',
                  role: editingPost.author.role || 'admin'
                },
                category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
                tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
                status: 'scheduled' as const,
                scheduledDate: scheduledDate.toISOString(),
                featured: values.featured || false,
                seo: {
                  metaTitle: values.metaTitle || values.title || '',
                  metaDescription: values.metaDescription || values.excerpt || '',
                  keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
                  slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
                },
                media: {
                  featuredImage: featuredImage || editingPost.media.featuredImage || '',
                  images: []
                },
                updatedAt: new Date().toISOString()
              };
              
              const updatedPosts = posts.map(p => p.id === editingPost.id ? {
                ...p,
                ...postData
              } : p);
              setPosts(updatedPosts);
              await reloadPostsFromMongoDB(); // Reload from MongoDB
              
              if (isNetworkError) {
                message.success(`Post scheduled locally for ${scheduledDate.format('YYYY-MM-DD HH:mm')}. Backend is not available.`);
              } else {
                // Backend is available but returned an error
                message.warning(`Failed to update in database: ${apiError.response?.data?.message || apiError.message || 'Unknown error'}`);
              }
              
              setModalVisible(false);
              setEditingPost(null);
              postForm.resetFields();
              setScheduledDate(null);
              setFeaturedImage(null);
              setFeaturedImageFileList([]);
              return;
            }
          }
        }
        
        // If post doesn't have MongoDB ID, update locally only
        if (!postIdToUpdate && editingPost && scheduledDate) {
          const postData = {
            title: values.title || 'Untitled Post',
            excerpt: values.excerpt || '',
            content: values.content || '',
            author: {
              id: editingPost.author.id,
              name: values.authorName || editingPost.author.name || 'Admin',
              avatar: editingPost.author.avatar || '',
              role: editingPost.author.role || 'admin'
            },
            category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
            tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
            status: 'scheduled' as const,
            scheduledDate: scheduledDate.toISOString(),
            featured: values.featured || false,
            seo: {
              metaTitle: values.metaTitle || values.title || '',
              metaDescription: values.metaDescription || values.excerpt || '',
              keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
              slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
            },
            media: {
              featuredImage: featuredImage || editingPost.media.featuredImage || '',
              images: []
            },
            updatedAt: new Date().toISOString()
          };
          
          const updatedPosts = posts.map(p => p.id === editingPost.id ? {
            ...p,
            ...postData
          } : p);
          setPosts(updatedPosts);
          // Note: Post not saved to MongoDB yet, only local state updated
          
          message.success(`Post scheduled locally for ${scheduledDate.format('YYYY-MM-DD HH:mm')} (post not yet saved to database).`);
          setModalVisible(false);
          setEditingPost(null);
          postForm.resetFields();
          setScheduledDate(null);
          setFeaturedImage(null);
          setFeaturedImageFileList([]);
          return;
        }
      }
      
      // Create new post (only if not editing)
      if (!editingPost && scheduledDate) {
        // Prepare data for API
        const postData: Partial<import('../services/blogService').BlogPost> & { authorName?: string } = {
          title: values.title || 'Untitled Post',
          excerpt: values.excerpt || '',
          content: values.content || '',
          authorName: values.authorName || 'Admin',
          category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
          tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
          status: 'scheduled',
          scheduledDate: scheduledDate.toISOString(),
          featured: values.featured || false,
          seo: {
            metaTitle: values.metaTitle || values.title || '',
            metaDescription: values.metaDescription || values.excerpt || '',
            keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
            slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
          },
          media: {
            featuredImage: featuredImage || '',
            images: []
          },
          language: values.language || 'en',
          template: 'default'
        };

        // Save to MongoDB via API
        try {
          const blogService = (await import('../services/blogService')).default;
          const savedPost = await blogService.createBlogPost(postData);
          console.log('✅ Scheduled post saved to MongoDB:', savedPost);
          
          // Wait a bit to ensure database has committed the transaction
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Reload from MongoDB to get the actual saved post with all fields
          await reloadPostsFromMongoDB();
          
          message.success(`Post scheduled for ${scheduledDate.format('YYYY-MM-DD HH:mm')} and saved to database!`);
        } catch (apiError: any) {
          console.error('❌ Error saving scheduled post to MongoDB:', apiError);
          // Fallback to local storage only
          const newPost = createNewPost(values, 'scheduled', scheduledDate);
          const updatedPosts = [newPost, ...posts];
          setPosts(updatedPosts);
          // Note: Post not saved to MongoDB, only local state updated
          message.warning(`Post scheduled locally. Failed to save to database: ${apiError.response?.data?.message || apiError.message}`);
        }
        
        setModalVisible(false);
        setEditingPost(null);
        postForm.resetFields();
        setScheduledDate(null);
        setFeaturedImage(null);
        setFeaturedImageFileList([]);
      }
    } catch (error: any) {
      console.error('❌ Error scheduling post:', error);
      message.error('Failed to schedule post: ' + (error.message || 'Unknown error'));
    }
  };

  const handlePublish = async (values: any) => {
    try {
      // Check if we're editing an existing post
      if (editingPost) {
        // Check if post has MongoDB ID (24 character hex string) or is local-only
        const isMongoDBId = /^[0-9a-fA-F]{24}$/.test(editingPost.id);
        const postIdToUpdate = isMongoDBId ? editingPost.id : null;
        
        // Update existing post in MongoDB if it has a MongoDB ID
        if (postIdToUpdate) {
          try {
            const blogService = (await import('../services/blogService')).default;
            const postData: Partial<import('../services/blogService').BlogPost> & { authorName?: string } = {
              title: values.title || 'Untitled Post',
              excerpt: values.excerpt || '',
              content: values.content || '',
              authorName: values.authorName || editingPost?.author?.name || 'Admin',
              category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
              tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
              status: 'published',
              publishDate: new Date().toISOString(),
              featured: values.featured || false,
              seo: {
                metaTitle: values.metaTitle || values.title || '',
                metaDescription: values.metaDescription || values.excerpt || '',
                keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
                slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
              },
              media: {
                featuredImage: featuredImage || '',
                images: []
              },
              language: values.language || 'en',
              template: 'default'
            };
            
            const updatedPost = await blogService.updateBlogPost(postIdToUpdate, postData);
            console.log('✅ Post updated in MongoDB:', updatedPost);
            
            // Update local state
            const updatedPosts: BlogPost[] = posts.map(p => {
              if (p.id === editingPost.id) {
                const updatedSeo = postData.seo || p.seo;
                return {
                  ...p,
                  title: postData.title || p.title,
                  excerpt: postData.excerpt || p.excerpt,
                  content: postData.content || p.content,
                  author: {
                    id: editingPost.author.id,
                    name: (postData as any).authorName || p.author.name,
                    avatar: p.author.avatar,
                    role: p.author.role
                  },
                  category: postData.category || p.category,
                  tags: postData.tags || p.tags,
                  status: 'published',
                  publishDate: new Date().toISOString(),
                  featured: postData.featured ?? p.featured,
                  seo: {
                    metaTitle: updatedSeo?.metaTitle || p.seo.metaTitle,
                    metaDescription: updatedSeo?.metaDescription || p.seo.metaDescription,
                    keywords: updatedSeo?.keywords || p.seo.keywords,
                    slug: updatedSeo?.slug || p.seo.slug
                  },
                  media: {
                    featuredImage: postData.media?.featuredImage || p.media.featuredImage,
                    images: postData.media?.images || p.media.images
                  },
                  language: (postData.language || p.language) as 'en' | 'ja',
                  updatedAt: new Date().toISOString()
                };
              }
              return p;
            });
            setPosts(updatedPosts);
            await reloadPostsFromMongoDB(); // Reload from MongoDB
            
            message.success('Post updated and published successfully!');
            setModalVisible(false);
            setEditingPost(null);
            postForm.resetFields();
            setScheduledDate(null);
            setFeaturedImage(null);
            setFeaturedImageFileList([]);
            return;
          } catch (apiError: any) {
            console.error('❌ Error updating post in MongoDB:', apiError);
            // Check if it's a network error (backend not available)
            const isNetworkError = apiError?.isNetworkError === true ||
                                   apiError?.code === 'ERR_NETWORK' ||
                                   apiError?.message?.includes('Network Error') || 
                                   apiError?.message?.includes('Failed to fetch') ||
                                   apiError?.message?.includes('ERR_CONNECTION_REFUSED') ||
                                   !apiError?.response; // No response means network error
            
            // Update local state even if API fails
            if (editingPost) {
              const postData = {
                title: values.title || 'Untitled Post',
                excerpt: values.excerpt || '',
                content: values.content || '',
                author: {
                  id: editingPost.author.id,
                  name: values.authorName || editingPost.author.name || 'Admin',
                  avatar: editingPost.author.avatar || '',
                  role: editingPost.author.role || 'admin'
                },
                category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
                tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
                status: 'published' as const,
                publishDate: new Date().toISOString(),
                featured: values.featured || false,
                seo: {
                  metaTitle: values.metaTitle || values.title || '',
                  metaDescription: values.metaDescription || values.excerpt || '',
                  keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
                  slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
                },
                media: {
                  featuredImage: featuredImage || editingPost.media.featuredImage || '',
                  images: []
                },
                updatedAt: new Date().toISOString()
              };
              
              const updatedPosts = posts.map(p => p.id === editingPost.id ? {
                ...p,
                ...postData
              } : p);
              setPosts(updatedPosts);
              await reloadPostsFromMongoDB(); // Reload from MongoDB
              
              if (isNetworkError) {
                message.success('Post updated and published locally. Backend is not available.');
              } else {
                // Backend is available but returned an error
                message.warning('Failed to update in database: ' + (apiError.response?.data?.message || apiError.message || 'Unknown error'));
              }
              
              setModalVisible(false);
              setEditingPost(null);
              postForm.resetFields();
              setScheduledDate(null);
              setFeaturedImage(null);
              setFeaturedImageFileList([]);
              return;
            }
          }
        }
        
        // If post doesn't have MongoDB ID, update locally only
        if (!postIdToUpdate && editingPost) {
          const postData = {
            title: values.title || 'Untitled Post',
            excerpt: values.excerpt || '',
            content: values.content || '',
            author: {
              id: editingPost.author.id,
              name: values.authorName || editingPost.author.name || 'Admin',
              avatar: editingPost.author.avatar || '',
              role: editingPost.author.role || 'admin'
            },
            category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
            tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
            status: 'published' as const,
            publishDate: new Date().toISOString(),
            featured: values.featured || false,
            seo: {
              metaTitle: values.metaTitle || values.title || '',
              metaDescription: values.metaDescription || values.excerpt || '',
              keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
              slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
            },
            media: {
              featuredImage: featuredImage || editingPost.media.featuredImage || '',
              images: []
            },
            updatedAt: new Date().toISOString()
          };
          
          const updatedPosts = posts.map(p => p.id === editingPost.id ? {
            ...p,
            ...postData
          } : p);
          setPosts(updatedPosts);
          // Note: Post not saved to MongoDB yet, only local state updated
          
          message.success('Post updated and published locally (post not yet saved to database).');
          setModalVisible(false);
          setEditingPost(null);
          postForm.resetFields();
          setScheduledDate(null);
          setFeaturedImage(null);
          setFeaturedImageFileList([]);
          return;
        }
      }
      
      // Create new post (only if not editing)
      if (!editingPost) {
        // Prepare data for API
        const postData: Partial<import('../services/blogService').BlogPost> & { authorName?: string } = {
          title: values.title || 'Untitled Post',
          excerpt: values.excerpt || '',
          content: values.content || '',
          authorName: values.authorName || 'Admin',
          category: categories.find(cat => cat.id === values.category)?.name || values.category || 'Uncategorized',
          tags: Array.isArray(values.tags) ? values.tags : (values.tags ? values.tags.split(',').map((t: string) => t.trim()) : []),
          status: 'published',
          publishDate: new Date().toISOString(),
          featured: values.featured || false,
          seo: {
            metaTitle: values.metaTitle || values.title || '',
            metaDescription: values.metaDescription || values.excerpt || '',
            keywords: values.keywords ? values.keywords.split(',').map((k: string) => k.trim()) : [],
            slug: values.slug || values.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'untitled-post'
          },
          media: {
            featuredImage: featuredImage || '',
            images: []
          },
          language: values.language || 'en',
          template: 'default'
        };

        // Save to MongoDB via API
        try {
          const blogService = (await import('../services/blogService')).default;
          const savedPost = await blogService.createBlogPost(postData);
          console.log('✅ Post saved to MongoDB:', savedPost);
          
          // Wait a bit to ensure database has committed the transaction
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Reload from MongoDB to get the actual saved post with all fields
          await reloadPostsFromMongoDB();
          
          message.success('Post published successfully and saved to database!');
        } catch (apiError: any) {
          console.error('❌ Error saving to MongoDB:', apiError);
          // Fallback to local storage only
          const newPost = createNewPost(values, 'published');
          const updatedPosts = [newPost, ...posts];
          setPosts(updatedPosts);
          // Note: Post not saved to MongoDB, only local state updated
          message.warning('Post saved locally. Failed to save to database: ' + (apiError.response?.data?.message || apiError.message));
        }
        
        setModalVisible(false);
        setEditingPost(null);
        postForm.resetFields();
        setScheduledDate(null);
        setFeaturedImage(null);
        setFeaturedImageFileList([]);
      }
    } catch (error: any) {
      console.error('❌ Error publishing post:', error);
      message.error('Failed to publish post: ' + (error.message || 'Unknown error'));
    }
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    
    // Find category ID from category name
    const categoryId = categories.find(cat => cat.name === post.category)?.id || post.category;
    
    // Populate form with post data
    postForm.setFieldsValue({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      authorName: post.author.name,
      category: categoryId,
      tags: post.tags,
      status: post.status,
      featured: post.featured,
      metaTitle: post.seo.metaTitle,
      metaDescription: post.seo.metaDescription,
      slug: post.seo.slug,
      keywords: post.seo.keywords.join(', '),
      language: post.language || 'en'
    });
    
    // Set scheduled date if exists
    if (post.scheduledDate) {
      setScheduledDate(dayjs(post.scheduledDate));
    } else {
      setScheduledDate(null);
    }
    
    // Set featured image
    const imageUrl = post.media?.featuredImage || '';
    if (imageUrl) {
      setFeaturedImage(imageUrl);
      // Create a file list item for display
      setFeaturedImageFileList([{
        uid: '-1',
        name: 'featured-image.jpg',
        status: 'done',
        url: imageUrl
      }]);
    } else {
      setFeaturedImage(null);
      setFeaturedImageFileList([]);
    }
    
    setModalVisible(true);
  };

  const handleDeletePost = async (postId: string) => {
    try {
      const blogService = (await import('../services/blogService')).default;
      await blogService.deleteBlogPost(postId);
      await reloadPostsFromMongoDB(); // Reload from MongoDB
      message.success('Post deleted successfully');
    } catch (error: any) {
      console.error('Error deleting post:', error);
      message.error('Failed to delete post: ' + (error.response?.data?.message || error.message || 'Unknown error'));
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedPosts.length === 0) {
      message.warning('Please select posts first');
      return;
    }

    try {
      const blogService = (await import('../services/blogService')).default;
      
      switch (action) {
        case 'publish':
          // Update each selected post to published status
          for (const postId of selectedPosts) {
            const post = posts.find(p => p.id === postId);
            if (post) {
              try {
                await blogService.updateBlogPost(postId, {
                  status: 'published',
                  publishDate: new Date().toISOString()
                });
              } catch (error) {
                console.error(`Error publishing post ${postId}:`, error);
              }
            }
          }
          await reloadPostsFromMongoDB(); // Reload from MongoDB
          message.success(`${selectedPosts.length} posts published`);
          break;
        case 'archive':
          // Update each selected post to archived status
          for (const postId of selectedPosts) {
            const post = posts.find(p => p.id === postId);
            if (post) {
              try {
                await blogService.updateBlogPost(postId, {
                  status: 'archived'
                });
              } catch (error) {
                console.error(`Error archiving post ${postId}:`, error);
              }
            }
          }
          await reloadPostsFromMongoDB(); // Reload from MongoDB
          message.success(`${selectedPosts.length} posts archived`);
          break;
        case 'delete':
          // Delete each selected post
          for (const postId of selectedPosts) {
            try {
              await blogService.deleteBlogPost(postId);
            } catch (error) {
              console.error(`Error deleting post ${postId}:`, error);
            }
          }
          await reloadPostsFromMongoDB(); // Reload from MongoDB
          message.success(`${selectedPosts.length} posts deleted`);
          break;
      }
      setSelectedPosts([]);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      message.error('Failed to perform bulk action: ' + (error.message || 'Unknown error'));
    }
  };

  const postColumns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: BlogPost) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>
            {text}
            {record.featured && <StarOutlined style={{ color: '#faad14', marginLeft: 8 }} />}
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.excerpt ? (record.excerpt.length > 60 ? record.excerpt.substring(0, 60) + '...' : record.excerpt) : 'No excerpt'}
          </Text>
        </div>
      )
    },
    {
      title: 'Author',
      dataIndex: 'author',
      key: 'author',
      render: (author: BlogPost['author']) => (
        <Space>
          <Avatar size="small">{author.avatar}</Avatar>
          <div>
            <div style={{ fontWeight: 500 }}>{author.name}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>{author.role}</Text>
          </div>
        </Space>
      )
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="blue">{category}</Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Analytics',
      key: 'analytics',
      render: (record: BlogPost) => (
        <Space direction="vertical" size="small">
          <Text style={{ fontSize: '12px' }}>
            <EyeOutlined /> {record.analytics.views}
          </Text>
          <Text style={{ fontSize: '12px' }}>
            <LikeOutlined /> {record.analytics.likes}
          </Text>
          <Text style={{ fontSize: '12px' }}>
            <CommentOutlined /> {record.analytics.comments}
          </Text>
        </Space>
      )
    },
    {
      title: 'Date',
      dataIndex: 'publishDate',
      key: 'publishDate',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY')
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: BlogPost) => (
        <Space>
          <Button 
            type="text" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => navigate(`/blog/${record.id}`)}
          />
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => handleEditPost(record)}
          />
          <Popconfirm
            title="Are you sure you want to delete this post?"
            onConfirm={() => handleDeletePost(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  const renderOverview = () => (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Posts"
              value={posts.length}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Published"
              value={posts.filter(p => p.status === 'published').length}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Drafts"
              value={posts.filter(p => p.status === 'draft').length}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Views"
              value={posts.reduce((sum, post) => sum + post.analytics.views, 0)}
              prefix={<EyeOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Recent Posts" extra={<Button type="link">View All</Button>}>
            <List
              dataSource={posts.slice(0, 5)}
              renderItem={(post) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar>{post.author.avatar}</Avatar>}
                    title={post.title}
                    description={
                      <Space>
                        <Text type="secondary">{post.author.name}</Text>
                        <Tag color={getStatusColor(post.status)}>
                          {post.status}
                        </Tag>
                        <Text type="secondary">{dayjs(post.publishDate).format('MMM DD')}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Popular Categories">
            <List
              dataSource={categories}
              renderItem={(category) => (
                <List.Item>
                  <List.Item.Meta
                    title={category.name}
                    description={`${category.postCount} posts`}
                  />
                  <Progress 
                    percent={Math.round((category.postCount / posts.length) * 100)} 
                    size="small"
                    strokeColor={category.color}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderPosts = () => (
    <div>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreatePost}>
              Create New Post
            </Button>
            <Button 
              icon={<UploadOutlined />} 
              disabled={selectedPosts.length === 0}
              onClick={() => handleBulkAction('publish')}
            >
              Publish Selected
            </Button>
            <Button 
              icon={<StopOutlined />} 
              disabled={selectedPosts.length === 0}
              onClick={() => handleBulkAction('archive')}
            >
              Archive Selected
            </Button>
            <Popconfirm
              title="Are you sure you want to delete selected posts?"
              onConfirm={() => handleBulkAction('delete')}
              disabled={selectedPosts.length === 0}
            >
              <Button 
                danger 
                icon={<DeleteOutlined />} 
                disabled={selectedPosts.length === 0}
              >
                Delete Selected
              </Button>
            </Popconfirm>
          </Space>
        </div>

        <Table
          columns={postColumns}
          dataSource={posts}
          rowKey="id"
          rowSelection={{
            selectedRowKeys: selectedPosts,
            onChange: (selectedRowKeys) => setSelectedPosts(selectedRowKeys as string[])
          }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} posts`
          }}
        />
      </Card>
    </div>
  );

  // Filter news posts (category is "News" or has "News" tag)
  const newsPosts = posts.filter(post => {
    const categoryIsNews = post.category?.toLowerCase().trim() === 'news';
    const hasNewsTag = Array.isArray(post.tags) && post.tags.some(tag => 
      typeof tag === 'string' && tag.toLowerCase().trim() === 'news'
    );
    return categoryIsNews || hasNewsTag;
  });

  const renderNews = () => {
    // Filter news posts based on search and filters
    const filteredNewsPosts = newsPosts.filter(post => {
      const matchesSearch = !newsSearchQuery || 
        post.title.toLowerCase().includes(newsSearchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(newsSearchQuery.toLowerCase());
      
      const matchesStatus = newsStatusFilter === 'all' || post.status === newsStatusFilter;
      
      const matchesDate = (() => {
        if (newsDateFilter === 'all') return true;
        const postDate = new Date(post.publishDate || post.createdAt);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (newsDateFilter === 'today') return daysDiff === 0;
        if (newsDateFilter === 'week') return daysDiff <= 7;
        if (newsDateFilter === 'month') return daysDiff <= 30;
        return true;
      })();
      
      return matchesSearch && matchesStatus && matchesDate;
    });

    // News statistics
    const newsStats = {
      total: newsPosts.length,
      published: newsPosts.filter(p => p.status === 'published').length,
      draft: newsPosts.filter(p => p.status === 'draft').length,
      scheduled: newsPosts.filter(p => p.status === 'scheduled').length,
      totalViews: newsPosts.reduce((sum, p) => sum + (p.analytics?.views || 0), 0),
      totalLikes: newsPosts.reduce((sum, p) => sum + (p.analytics?.likes || 0), 0),
    };

    return (
      <div>
        {/* News Statistics */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total News"
                value={newsStats.total}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Published"
                value={newsStats.published}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Views"
                value={newsStats.totalViews}
                prefix={<EyeOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Likes"
                value={newsStats.totalLikes}
                prefix={<LikeOutlined />}
                valueStyle={{ color: '#eb2f96' }}
              />
            </Card>
          </Col>
        </Row>

        {/* News Management Card */}
        <Card>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <Space size="middle" wrap>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => {
                setEditingPost(null);
                postForm.resetFields();
                setFeaturedImage(null);
                setFeaturedImageFileList([]);
                setScheduledDate(null);
                const newsCategory = categories.find(c => c.name.toLowerCase() === 'news');
                postForm.setFieldsValue({
                  category: newsCategory?.id || 'news',
                  tags: ['News'],
                  featured: false
                });
                setModalVisible(true);
              }}>
                Create News Article
              </Button>
              <Button 
                icon={<UploadOutlined />} 
                disabled={selectedPosts.length === 0}
                onClick={() => handleBulkAction('publish')}
              >
                Publish Selected
              </Button>
              <Button 
                icon={<StopOutlined />} 
                disabled={selectedPosts.length === 0}
                onClick={() => handleBulkAction('archive')}
              >
                Archive Selected
              </Button>
              <Popconfirm
                title="Are you sure you want to delete selected news articles?"
                onConfirm={() => handleBulkAction('delete')}
                disabled={selectedPosts.length === 0}
              >
                <Button 
                  danger 
                  icon={<DeleteOutlined />} 
                  disabled={selectedPosts.length === 0}
                >
                  Delete Selected
                </Button>
              </Popconfirm>
            </Space>
          </div>

          {/* Filters */}
          <div style={{ marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <Input
              placeholder="Search news articles..."
              prefix={<SearchOutlined />}
              style={{ width: 300, maxWidth: '100%' }}
              value={newsSearchQuery}
              onChange={(e) => setNewsSearchQuery(e.target.value)}
              allowClear
            />
            <Select
              placeholder="Filter by Status"
              style={{ width: 150 }}
              value={newsStatusFilter}
              onChange={setNewsStatusFilter}
            >
              <Option value="all">All Status</Option>
              <Option value="published">Published</Option>
              <Option value="draft">Draft</Option>
              <Option value="scheduled">Scheduled</Option>
              <Option value="archived">Archived</Option>
            </Select>
            <Select
              placeholder="Filter by Date"
              style={{ width: 150 }}
              value={newsDateFilter}
              onChange={setNewsDateFilter}
            >
              <Option value="all">All Time</Option>
              <Option value="today">Today</Option>
              <Option value="week">This Week</Option>
              <Option value="month">This Month</Option>
            </Select>
          </div>

          {/* News Posts Table */}
          <Table
            columns={postColumns}
            dataSource={filteredNewsPosts}
            rowKey="id"
            rowSelection={{
              selectedRowKeys: selectedPosts.filter(id => 
                filteredNewsPosts.some(p => p.id === id)
              ),
              onChange: (selectedRowKeys) => {
                const allSelected = [...selectedPosts];
                const filteredIds = filteredNewsPosts.map(p => p.id);
                const newSelected = allSelected.filter(id => 
                  !filteredIds.includes(id) || selectedRowKeys.includes(id)
                );
                selectedRowKeys.forEach(id => {
                  if (!newSelected.includes(id as string)) {
                    newSelected.push(id as string);
                  }
                });
                setSelectedPosts(newSelected);
              }
            }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} news articles`
            }}
            locale={{
              emptyText: newsPosts.length === 0 
                ? 'No news articles yet. Create your first news article!'
                : 'No news articles match your filters.'
            }}
          />
        </Card>
      </div>
    );
  };

  const renderContent = () => {
    switch (selectedMenu) {
      case 'overview':
        return renderOverview();
      case 'posts':
        return renderPosts();
      case 'categories':
        return <div>Categories Management (Coming Soon)</div>;
      case 'tags':
        return renderNews();
      case 'media':
        return <div>Media Library (Coming Soon)</div>;
      case 'authors':
        return <div>Authors Management (Coming Soon)</div>;
      case 'analytics':
        return <div>Analytics Dashboard (Coming Soon)</div>;
      case 'calendar':
        return <div>Content Calendar (Coming Soon)</div>;
      case 'settings':
        return <div>Settings (Coming Soon)</div>;
      default:
        return renderOverview();
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }} className="news-blog-dashboard">
      <Sider width={250} style={{ background: '#fff', borderRight: '1px solid #f0f0f0' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
          <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
            Content Manager
          </Title>
          <Text type="secondary">News & Blog Dashboard</Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedMenu]}
          items={menuItems}
          onClick={({ key }) => setSelectedMenu(key)}
          style={{ borderRight: 'none' }}
        />
      </Sider>
      
      <Layout>
        <Header style={{ 
          background: '#fff', 
          padding: '0 24px', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate(-1)}
              style={{ marginRight: 8 }}
            >
              Back
            </Button>
            <Button 
              icon={<HomeOutlined />} 
              onClick={() => navigate('/')}
            >
              Home
            </Button>
            <Title level={3} style={{ margin: 0, marginLeft: 16 }}>
              {menuItems.find(item => item.key === selectedMenu)?.label}
            </Title>
          </div>
          <Space>
            <Button icon={<SearchOutlined />}>Search</Button>
            <Button icon={<FilterOutlined />}>Filter</Button>
            <Button icon={<ExportOutlined />}>Export</Button>
          </Space>
        </Header>
        
        <Content style={{ padding: '24px', background: '#f5f5f5' }}>
          {renderContent()}
        </Content>
      </Layout>

      {/* Post Editor Modal */}
      <Modal
        title={
          <Space>
            <FileTextOutlined />
            <span>{editingPost ? 'Edit Post' : 'Create New Post'}</span>
          </Space>
        }
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingPost(null);
          postForm.resetFields();
          setScheduledDate(null);
          setFeaturedImage(null);
          setFeaturedImageFileList([]);
        }}
        width={1200}
        style={{ top: 20 }}
        footer={[
          <Button 
            key="cancel" 
            onClick={() => {
              setModalVisible(false);
              setEditingPost(null);
              postForm.resetFields();
              setScheduledDate(null);
              setFeaturedImage(null);
              setFeaturedImageFileList([]);
            }}
          >
            Cancel
          </Button>,
          <Button 
            key="draft" 
            icon={<SaveOutlined />}
            onClick={() => {
              postForm.validateFields().then(values => {
                handleSaveDraft(values);
              }).catch(() => {
                message.error('Please fill in required fields');
              });
            }}
          >
            Save as Draft
          </Button>,
          <Button 
            key="schedule" 
            icon={<ScheduleOutlined />}
            onClick={() => {
              postForm.validateFields().then(values => {
                handleSchedule(values);
              }).catch(() => {
                message.error('Please fill in required fields');
              });
            }}
          >
            Schedule
          </Button>,
          <Button 
            key="publish" 
            type="primary" 
            icon={<SendOutlined />}
            onClick={() => {
              postForm.validateFields().then(values => {
                handlePublish(values);
              }).catch(() => {
                message.error('Please fill in required fields');
              });
            }}
          >
            Publish
          </Button>
        ]}
      >
        <Form
          form={postForm}
          layout="vertical"
          initialValues={{
            featured: false,
            language: 'en',
            status: 'draft'
          }}
        >
          <Row gutter={24}>
            <Col span={16}>
              {/* Main Content */}
              <Card title="Content" style={{ marginBottom: 16 }}>
                <Form.Item
                  label="Title"
                  name="title"
                  rules={[{ required: true, message: 'Please enter post title' }]}
                >
                  <Input 
                    placeholder="Enter post title..." 
                    size="large"
                    style={{ fontSize: '16px', fontWeight: 500 }}
                  />
                </Form.Item>

                <Form.Item
                  label="Excerpt"
                  name="excerpt"
                  rules={[{ required: true, message: 'Please enter post excerpt' }]}
                  help="A short summary of your post (recommended: 150-200 characters)"
                >
                  <TextArea
                    rows={3}
                    placeholder="Write a brief summary of your post..."
                    maxLength={300}
                    showCount
                  />
                </Form.Item>

                <Form.Item
                  label="Content"
                  name="content"
                  rules={[{ required: true, message: 'Please enter post content' }]}
                >
                  <TextArea
                    rows={15}
                    placeholder="Write your post content here..."
                    style={{ fontFamily: 'monospace' }}
                  />
                </Form.Item>
              </Card>

              {/* SEO Settings */}
              <Card title="SEO Settings" style={{ marginBottom: 16 }}>
                <Form.Item
                  label="Meta Title"
                  name="metaTitle"
                  help="SEO title (recommended: 50-60 characters)"
                >
                  <Input placeholder="Enter meta title..." maxLength={60} showCount />
                </Form.Item>

                <Form.Item
                  label="Meta Description"
                  name="metaDescription"
                  help="SEO description (recommended: 150-160 characters)"
                >
                  <TextArea
                    rows={3}
                    placeholder="Enter meta description..."
                    maxLength={160}
                    showCount
                  />
                </Form.Item>

                <Form.Item
                  label="Slug"
                  name="slug"
                  help="URL-friendly version of the title"
                >
                  <Input placeholder="post-url-slug" />
                </Form.Item>

                <Form.Item
                  label="Keywords"
                  name="keywords"
                  help="Comma-separated keywords for SEO"
                >
                  <Input placeholder="keyword1, keyword2, keyword3" />
                </Form.Item>
              </Card>
            </Col>

            <Col span={8}>
              {/* Publish Settings */}
              <Card title="Publish" style={{ marginBottom: 16 }}>
                <Form.Item
                  label="Status"
                  name="status"
                >
                  <Select>
                    <Option value="draft">Draft</Option>
                    <Option value="published">Published</Option>
                    <Option value="scheduled">Scheduled</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label="Schedule Date"
                  name="scheduledDate"
                >
                  <DatePicker
                    showTime
                    format="YYYY-MM-DD HH:mm"
                    style={{ width: '100%' }}
                    value={scheduledDate}
                    onChange={(date) => setScheduledDate(date)}
                    placeholder="Select date and time"
                  />
                </Form.Item>

                <Form.Item
                  label="Author"
                  name="authorName"
                  rules={[{ required: true, message: 'Please enter author name' }]}
                >
                  <Input 
                    placeholder="Enter author name..." 
                    prefix={<UserOutlined />}
                  />
                </Form.Item>

                <Form.Item
                  label="Language"
                  name="language"
                >
                  <Select>
                    <Option value="en">English</Option>
                    <Option value="ja">Japanese</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="featured"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="Featured" unCheckedChildren="Not Featured" />
                </Form.Item>
              </Card>

              {/* Categories & Tags */}
              <Card title="Categories & Tags" style={{ marginBottom: 16 }}>
                <Form.Item
                  label="Category"
                  name="category"
                  rules={[{ required: true, message: 'Please select a category' }]}
                  help="Select a category that best fits your post"
                >
                  <Select 
                    placeholder="Select category"
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {categories.map(category => (
                      <Option key={category.id} value={category.id}>
                        {category.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  label="Tags"
                  name="tags"
                  help="Select existing tags or type to create new ones (press Enter to add)"
                >
                  <Select
                    mode="tags"
                    placeholder="Select or type tags (press Enter to add)"
                    style={{ width: '100%' }}
                    tokenSeparators={[',']}
                    showSearch
                    filterOption={(input, option) =>
                      (option?.value as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {tags.map(tag => (
                      <Option key={tag.id} value={tag.name}>
                        {tag.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Card>

              {/* Featured Image */}
              <Card title="Featured Image" style={{ marginBottom: 16 }}>
                <Form.Item name="featuredImage">
                  <Upload
                    listType="picture-card"
                    maxCount={1}
                    fileList={featuredImageFileList}
                    beforeUpload={async (file) => {
                      // Upload to backend immediately
                      try {
                        const blogService = (await import('../services/blogService')).default;
                        const imageUrl = await blogService.uploadBlogPostImage(file);
                        setFeaturedImage(imageUrl);
                        message.success('Image uploaded successfully');
                        return false; // Prevent default upload
                      } catch (error: any) {
                        console.error('Error uploading image:', error);
                        message.error('Failed to upload image: ' + (error.response?.data?.message || error.message));
                        return false;
                      }
                    }}
                    onChange={(info) => {
                      setFeaturedImageFileList(info.fileList);
                      
                      // Handle file removal
                      if (info.file.status === 'removed' || info.fileList.length === 0) {
                        setFeaturedImage(null);
                        setFeaturedImageFileList([]);
                        postForm.setFieldsValue({ featuredImage: null });
                      }
                    }}
                    onRemove={() => {
                      setFeaturedImage(null);
                      setFeaturedImageFileList([]);
                      postForm.setFieldsValue({ featuredImage: null });
                      return true;
                    }}
                  >
                    {featuredImageFileList.length === 0 && (
                      <div>
                        <PlusOutlined />
                        <div style={{ marginTop: 8 }}>Upload</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>
              </Card>
            </Col>
          </Row>
        </Form>
      </Modal>
    </Layout>
  );
};

export default NewsBlogDashboard; 