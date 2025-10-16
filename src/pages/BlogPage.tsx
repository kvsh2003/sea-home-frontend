import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Tag, 
  Space, 
  Button, 
  Input,
  Select,
  Avatar,
  Divider,
  List,
  Pagination,
  Grid
} from 'antd';
import { 
  SearchOutlined, 
  CalendarOutlined, 
  UserOutlined,
  EyeOutlined,
  LikeOutlined,
  MessageOutlined,
  BookOutlined,
  HomeOutlined,
  GlobalOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

interface BlogPost {
  id: string;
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
  image: string;
  featured: boolean;
}

const BlogPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  // Mock blog data
  const blogPosts: BlogPost[] = [
    {
      id: '1',
      title: 'Complete Guide to Renting an Apartment in Tokyo as a Foreigner',
      excerpt: 'Everything you need to know about finding and renting an apartment in Tokyo, from required documents to cultural considerations.',
      content: 'Tokyo is one of the most exciting cities in the world, but finding accommodation as a foreigner can be challenging...',
      author: {
        name: 'Yuki Tanaka',
        avatar: 'YT',
        role: 'Senior Real Estate Agent'
      },
      category: 'Rental Guide',
      tags: ['Tokyo', 'Rental', 'Foreigner', 'Guide'],
      publishDate: '2025-01-12',
      readTime: 8,
      views: 1247,
      likes: 89,
      comments: 23,
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600',
      featured: true
    },
    {
      id: '2',
      title: 'Student Housing in Japan: What International Students Need to Know',
      excerpt: 'A comprehensive overview of student accommodation options, costs, and application processes for international students.',
      content: 'Studying in Japan is an incredible opportunity, but finding the right accommodation is crucial for your success...',
      author: {
        name: 'Sarah Johnson',
        avatar: 'SJ',
        role: 'Student Housing Specialist'
      },
      category: 'Student Housing',
      tags: ['Student', 'Housing', 'International', 'University'],
      publishDate: '2025-02-18',
      readTime: 6,
      views: 892,
      likes: 67,
      comments: 18,
      image: 'https://images.unsplash.com/photo-1560448075-bb485b067938?w=600',
      featured: true
    },
    {
      id: '3',
      title: 'Understanding Japanese Rental Contracts: Key Terms and Conditions',
      excerpt: 'Decode the complex world of Japanese rental agreements and understand what you\'re signing up for.',
      content: 'Japanese rental contracts can be quite different from what you might be used to in your home country...',
      author: {
        name: 'Kenji Yamamoto',
        avatar: 'KY',
        role: 'Legal Advisor'
      },
      category: 'Legal Guide',
      tags: ['Contracts', 'Legal', 'Rental', 'Japan'],
      publishDate: '2025-03-05',
      readTime: 10,
      views: 756,
      likes: 45,
      comments: 12,
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600',
      featured: false
    },
    {
      id: '4',
      title: 'Best Neighborhoods in Osaka for Expats and Foreign Workers',
      excerpt: 'Discover the most foreigner-friendly areas in Osaka with detailed insights into lifestyle, costs, and amenities.',
      content: 'Osaka offers a fantastic quality of life for expats, with several neighborhoods that are particularly welcoming...',
      author: {
        name: 'Emma Wilson',
        avatar: 'EW',
        role: 'Osaka Area Specialist'
      },
      category: 'Location Guide',
      tags: ['Osaka', 'Neighborhoods', 'Expats', 'Lifestyle'],
      publishDate: '2025-04-22',
      readTime: 7,
      views: 634,
      likes: 38,
      comments: 9,
      image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=600',
      featured: false
    },
    {
      id: '5',
      title: 'Furnished vs Unfurnished: Making the Right Choice for Your Stay',
      excerpt: 'Compare the pros and cons of furnished and unfurnished apartments to make the best decision for your needs.',
      content: 'One of the biggest decisions you\'ll face when renting in Japan is whether to choose furnished or unfurnished...',
      author: {
        name: 'Maria Garcia',
        avatar: 'MG',
        role: 'Interior Design Consultant'
      },
      category: 'Lifestyle',
      tags: ['Furnished', 'Unfurnished', 'Comparison', 'Lifestyle'],
      publishDate: '2025-05-10',
      readTime: 5,
      views: 523,
      likes: 29,
      comments: 7,
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600',
      featured: false
    },
    {
      id: '6',
      title: 'Utilities Setup in Japan: A Step-by-Step Guide for New Residents',
      excerpt: 'Everything you need to know about setting up electricity, gas, water, and internet in your new Japanese home.',
      content: 'Setting up utilities in Japan can be overwhelming, especially if you don\'t speak Japanese...',
      author: {
        name: 'David Chen',
        avatar: 'DC',
        role: 'Utilities Specialist'
      },
      category: 'Utilities',
      tags: ['Utilities', 'Setup', 'Electricity', 'Internet'],
      publishDate: '2025-06-02',
      readTime: 9,
      views: 445,
      likes: 34,
      comments: 11,
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
      featured: false
    }
  ];

  const categories = [
    { value: 'all', label: 'All Categories', icon: <BookOutlined /> },
    { value: 'Rental Guide', label: 'Rental Guide', icon: <HomeOutlined /> },
    { value: 'Student Housing', label: 'Student Housing', icon: <GlobalOutlined /> },
    { value: 'Legal Guide', label: 'Legal Guide', icon: <DollarOutlined /> },
    { value: 'Location Guide', label: 'Location Guide', icon: <GlobalOutlined /> },
    { value: 'Lifestyle', label: 'Lifestyle', icon: <HomeOutlined /> },
    { value: 'Utilities', label: 'Utilities', icon: <DollarOutlined /> }
  ];

  const featuredPosts = blogPosts.filter(post => post.featured);
  const regularPosts = blogPosts.filter(post => !post.featured);

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const postsPerPage = 6;
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const currentPosts = filteredPosts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div style={{ background: '#f5f5f5' }}>
      {/* Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
        color: 'white',
        padding: isMobile ? '40px 0' : '60px 0',
        textAlign: 'center'
      }}>
        <div className="page-container">
          <Title level={1} style={{ color: 'white', marginBottom: 16, fontSize: isMobile ? '1.8rem' : undefined }}>
            SeaHome Net Blog
          </Title>
          <Paragraph style={{ fontSize: isMobile ? '1rem' : '1.2rem', color: 'rgba(255,255,255,0.9)', marginBottom: 32 }}>
            Expert insights, guides, and tips for living in Japan
          </Paragraph>
          
          {/* Search Bar */}
          <div style={{ maxWidth: isMobile ? '100%' : 600, margin: '0 auto' }}>
            <Search
              placeholder="Search articles, topics, or keywords..."
              size={isMobile ? 'middle' : 'large'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ borderRadius: 8 }}
            />
          </div>
        </div>
      </div>

      <div className="page-container" style={{ padding: '40px 20px' }}>
        {/* Category Filter */}
        <div style={{ marginBottom: 40 }}>
          <Row gutter={[8, 8]} justify="center">
            {categories.map(category => (
              <Col key={category.value}>
                <Button
                  type={selectedCategory === category.value ? 'primary' : 'default'}
                  icon={category.icon}
                  onClick={() => setSelectedCategory(category.value)}
                  style={{
                    borderRadius: 20,
                    height: isMobile ? 36 : 40,
                    padding: isMobile ? '0 12px' : '0 20px',
                    background: selectedCategory === category.value ? 
                      'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)' : 'white',
                    border: selectedCategory === category.value ? 'none' : '1px solid #d9d9d9'
                  }}
                >
                  {category.label}
                </Button>
              </Col>
            ))}
          </Row>
        </div>

        {/* Featured Posts */}
        {featuredPosts.length > 0 && (
          <div style={{ marginBottom: 60 }}>
            <Title level={2} style={{ marginBottom: 32, textAlign: 'center' }}>
              Featured Articles
            </Title>
            <Row gutter={[isMobile ? 16 : 32, isMobile ? 16 : 32]}>
              {featuredPosts.map(post => (
                <Col xs={24} lg={12} key={post.id}>
                  <Card
                    hoverable
                    style={{ 
                      borderRadius: 16,
                      overflow: 'hidden',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                      border: 'none'
                    }}
                    cover={
                      <div style={{ height: isMobile ? 180 : 250, overflow: 'hidden' }}>
                        <img
                          alt={post.title}
                          src={post.image}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    }
                  >
                    <div style={{ padding: '20px 0' }}>
                      <Space style={{ marginBottom: 12 }}>
                        <Tag color="blue">{post.category}</Tag>
                        <Tag color="green">Featured</Tag>
                      </Space>
                      
                      <Title level={3} style={{ marginBottom: 12, fontSize: isMobile ? '1.1rem' : '1.3rem' }}>
                        <Link to={`/blog/${post.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                          {post.title}
                        </Link>
                      </Title>
                      
                      <Paragraph style={{ color: '#666', marginBottom: 16, fontSize: isMobile ? '0.95rem' : undefined }}>
                        {post.excerpt}
                      </Paragraph>
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Space>
                          <Avatar size="small" icon={<UserOutlined />} />
                          <Text type="secondary">{post.author.name}</Text>
                        </Space>
                        <Space>
                          <CalendarOutlined />
                          <Text type="secondary">{formatDate(post.publishDate)}</Text>
                        </Space>
                      </div>
                      
                      <Divider style={{ margin: '16px 0' }} />
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Space>
                          <EyeOutlined />
                          <Text type="secondary">{post.views} views</Text>
                          <LikeOutlined />
                          <Text type="secondary">{post.likes} likes</Text>
                          <MessageOutlined />
                          <Text type="secondary">{post.comments} comments</Text>
                        </Space>
                        <Text type="secondary">{post.readTime} min read</Text>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {/* Regular Posts */}
        <div>
          <Title level={2} style={{ marginBottom: 32, textAlign: 'center' }}>
            Latest Articles
          </Title>
          
          <Row gutter={[isMobile ? 16 : 32, isMobile ? 16 : 32]}>
            {currentPosts.map(post => (
              <Col xs={24} sm={12} lg={8} key={post.id}>
                <Card
                  hoverable
                  style={{ 
                    borderRadius: 16,
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%'
                  }}
                  cover={
                    <div style={{ height: isMobile ? 160 : 200, overflow: 'hidden' }}>
                      <img
                        alt={post.title}
                        src={post.image}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  }
                >
                  <div style={{ padding: '16px 0' }}>
                    <Tag color="blue" style={{ marginBottom: 12 }}>{post.category}</Tag>
                    
                    <Title level={4} style={{ marginBottom: 12, fontSize: isMobile ? '1rem' : '1.1rem' }}>
                      <Link to={`/blog/${post.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {post.title}
                      </Link>
                    </Title>
                    
                    <Paragraph style={{ color: '#666', marginBottom: 16, fontSize: isMobile ? '0.85rem' : '0.9rem' }}>
                      {post.excerpt.length > 120 ? post.excerpt.substring(0, 120) + '...' : post.excerpt}
                    </Paragraph>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Space>
                        <Avatar size="small" icon={<UserOutlined />} />
                        <Text type="secondary" style={{ fontSize: isMobile ? '0.75rem' : '0.8rem' }}>{post.author.name}</Text>
                      </Space>
                      <Text type="secondary" style={{ fontSize: isMobile ? '0.75rem' : '0.8rem' }}>{post.readTime} min</Text>
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Pagination
                current={currentPage}
                total={filteredPosts.length}
                pageSize={postsPerPage}
                onChange={setCurrentPage}
                showSizeChanger={false}
                showQuickJumper
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} articles`}
              />
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default BlogPage; 