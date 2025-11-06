import React, { useState, useEffect } from 'react';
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
import FooterComponent from '../components/Footer';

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
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  // Real blog data - will be fetched from API
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  // Load blog posts from API
  useEffect(() => {
    const loadBlogPosts = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API call
        // const response = await fetch('/api/blog-posts');
        // const data = await response.json();
        // setBlogPosts(data);
        
        // For now, set empty array
        setBlogPosts([]);
      } catch (error) {
        console.error('Error loading blog posts:', error);
        setBlogPosts([]);
      } finally {
        setLoading(false);
      }
    };

    loadBlogPosts();
  }, []);

  const categories = [
    { value: 'all', label: t('blog.allCategories'), icon: <BookOutlined /> },
    { value: 'Rental Guide', label: t('blog.rentalGuide'), icon: <HomeOutlined /> },
    { value: 'Student Housing', label: t('blog.studentHousing'), icon: <GlobalOutlined /> },
    { value: 'Legal Guide', label: t('blog.legalGuide'), icon: <DollarOutlined /> },
    { value: 'Location Guide', label: t('blog.locationGuide'), icon: <GlobalOutlined /> },
    { value: 'Lifestyle', label: t('blog.lifestyle'), icon: <HomeOutlined /> },
    { value: 'Utilities', label: t('blog.utilities'), icon: <DollarOutlined /> }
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
    const locale = i18n.language === 'ja' ? 'ja-JP' : 'en-US';
    return new Date(dateString).toLocaleDateString(locale, {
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
            {t('blog.title')}
          </Title>
          <Paragraph style={{ fontSize: isMobile ? '1rem' : '1.2rem', color: 'rgba(255,255,255,0.9)', marginBottom: 32 }}>
            {t('blog.subtitle')}
          </Paragraph>
          
          {/* Search Bar */}
          <div style={{ maxWidth: isMobile ? '100%' : 600, margin: '0 auto' }}>
            <Search
              placeholder={t('blog.searchPlaceholder')}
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
              {t('blog.featuredArticles')}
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
                        <Tag color="green">{t('blog.featured')}</Tag>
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
                          <Text type="secondary">{post.views} {t('blog.views')}</Text>
                          <LikeOutlined />
                          <Text type="secondary">{post.likes} {t('blog.likes')}</Text>
                          <MessageOutlined />
                          <Text type="secondary">{post.comments} {t('blog.comments')}</Text>
                        </Space>
                        <Text type="secondary">{post.readTime} {t('blog.minRead')}</Text>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {/* Empty State for Featured Posts */}
        {!loading && featuredPosts.length === 0 && blogPosts.length > 0 && (
          <div style={{ marginBottom: 60, textAlign: 'center', padding: '40px 20px' }}>
            <BookOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
            <Title level={3} type="secondary">{t('blog.noFeaturedArticles')}</Title>
            <Paragraph type="secondary">{t('blog.checkBackLater')}</Paragraph>
          </div>
        )}

        {/* Regular Posts */}
        <div>
          <Title level={2} style={{ marginBottom: 32, textAlign: 'center' }}>
            {t('blog.latestArticles')}
          </Title>
          
          {/* Loading State */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }}>⏳</div>
              <Title level={3} type="secondary">{t('blog.loadingArticles')}</Title>
              <Paragraph type="secondary">{t('blog.pleaseWait')}</Paragraph>
            </div>
          )}

          {/* Empty State */}
          {!loading && blogPosts.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <BookOutlined style={{ fontSize: '64px', color: '#d9d9d9', marginBottom: '24px' }} />
              <Title level={3} type="secondary">{t('blog.noArticlesYet')}</Title>
              <Paragraph type="secondary" style={{ fontSize: '16px', marginBottom: '24px' }}>
                {t('blog.workingOnContent')}
              </Paragraph>
              <Button type="primary" size="large" icon={<BookOutlined />}>
                {t('blog.subscribeForUpdates')}
              </Button>
            </div>
          )}

          {/* Posts Grid */}
          {!loading && blogPosts.length > 0 && (
            <>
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
                          <Text type="secondary" style={{ fontSize: isMobile ? '0.75rem' : '0.8rem' }}>{post.readTime} {t('blog.min')}</Text>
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
                    showTotal={(total, range) => `${range[0]}-${range[1]} ${t('blog.paginationOf')} ${total} ${t('blog.paginationArticles')}`}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <FooterComponent />
    </div>
  );
};

export default BlogPage; 