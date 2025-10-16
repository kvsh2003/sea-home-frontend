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
  Menu as MenuComponent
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
  ExportOutlined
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

  // Mock data
  useEffect(() => {
    // Initialize with mock data
    const mockPosts: BlogPost[] = [
      {
        id: '1',
        title: 'Complete Guide to Renting an Apartment in Tokyo as a Foreigner',
        content: 'Tokyo is one of the most exciting cities in the world, but finding accommodation as a foreigner can be challenging...',
        excerpt: 'Everything you need to know about finding and renting an apartment in Tokyo, from required documents to cultural considerations.',
        author: {
          id: '1',
          name: 'Yuki Tanaka',
          avatar: 'YT',
          role: 'Senior Real Estate Agent'
        },
        category: 'Rental Guide',
        tags: ['Tokyo', 'Rental', 'Foreigner', 'Guide'],
        status: 'published',
        publishDate: '2024-12-15',
        featured: true,
        seo: {
          metaTitle: 'Complete Guide to Renting an Apartment in Tokyo as a Foreigner',
          metaDescription: 'Everything you need to know about finding and renting an apartment in Tokyo, from required documents to cultural considerations.',
          keywords: ['Tokyo', 'Rental', 'Foreigner', 'Guide', 'Apartment'],
          slug: 'complete-guide-renting-apartment-tokyo-foreigner'
        },
        media: {
          featuredImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600',
          images: []
        },
        analytics: {
          views: 1247,
          likes: 89,
          comments: 23,
          shares: 45
        },
        createdAt: '2024-12-10',
        updatedAt: '2024-12-15',
        language: 'en',
        template: 'standard',
        relatedPosts: []
      },
      {
        id: '2',
        title: 'Student Housing in Japan: What International Students Need to Know',
        content: 'Studying in Japan is an incredible opportunity, but finding the right accommodation is crucial for your success...',
        excerpt: 'A comprehensive overview of student accommodation options, costs, and application processes for international students.',
        author: {
          id: '2',
          name: 'Sarah Johnson',
          avatar: 'SJ',
          role: 'Student Housing Specialist'
        },
        category: 'Student Housing',
        tags: ['Student', 'Housing', 'International', 'University'],
        status: 'draft',
        publishDate: '2024-12-12',
        featured: false,
        seo: {
          metaTitle: 'Student Housing in Japan: What International Students Need to Know',
          metaDescription: 'A comprehensive overview of student accommodation options, costs, and application processes for international students.',
          keywords: ['Student', 'Housing', 'International', 'University', 'Japan'],
          slug: 'student-housing-japan-international-students'
        },
        media: {
          featuredImage: 'https://images.unsplash.com/photo-1560448075-bb485b067938?w=600',
          images: []
        },
        analytics: {
          views: 0,
          likes: 0,
          comments: 0,
          shares: 0
        },
        createdAt: '2024-12-08',
        updatedAt: '2024-12-08',
        language: 'en',
        template: 'standard',
        relatedPosts: []
      }
    ];

    const mockCategories: Category[] = [
      { id: '1', name: 'Rental Guide', slug: 'rental-guide', description: 'Guides for renting properties', postCount: 5, color: '#1890ff' },
      { id: '2', name: 'Student Housing', slug: 'student-housing', description: 'Student accommodation information', postCount: 3, color: '#52c41a' },
      { id: '3', name: 'Market Trends', slug: 'market-trends', description: 'Real estate market analysis', postCount: 2, color: '#faad14' },
      { id: '4', name: 'Tips & Advice', slug: 'tips-advice', description: 'Helpful tips for renters', postCount: 4, color: '#722ed1' }
    ];

    const mockTags: Tag[] = [
      { id: '1', name: 'Tokyo', slug: 'tokyo', postCount: 8, color: '#1890ff' },
      { id: '2', name: 'Rental', slug: 'rental', postCount: 12, color: '#52c41a' },
      { id: '3', name: 'Student', slug: 'student', postCount: 5, color: '#faad14' },
      { id: '4', name: 'Foreigner', slug: 'foreigner', postCount: 6, color: '#722ed1' },
      { id: '5', name: 'Guide', slug: 'guide', postCount: 10, color: '#eb2f96' }
    ];

    const mockAuthors: Author[] = [
      {
        id: '1',
        name: 'Yuki Tanaka',
        email: 'yuki@seahome.net',
        avatar: 'YT',
        role: 'admin',
        bio: 'Senior Real Estate Agent with 10+ years of experience in Tokyo',
        socialLinks: {
          twitter: '@yukitanaka',
          linkedin: 'yuki-tanaka',
          website: 'yukitanaka.com'
        },
        postCount: 15,
        joinDate: '2023-01-15'
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        email: 'sarah@seahome.net',
        avatar: 'SJ',
        role: 'editor',
        bio: 'Student Housing Specialist helping international students',
        socialLinks: {
          twitter: '@sarahjohnson',
          linkedin: 'sarah-johnson'
        },
        postCount: 8,
        joinDate: '2023-03-20'
      }
    ];

    const mockMediaFiles: MediaFile[] = [
      {
        id: '1',
        name: 'tokyo-apartment.jpg',
        url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600',
        type: 'image',
        size: 245760,
        altText: 'Modern apartment in Tokyo',
        caption: 'Beautiful modern apartment in Shibuya, Tokyo',
        uploadedBy: 'Yuki Tanaka',
        uploadedAt: '2024-12-10',
        usageCount: 3
      },
      {
        id: '2',
        name: 'student-housing.jpg',
        url: 'https://images.unsplash.com/photo-1560448075-bb485b067938?w=600',
        type: 'image',
        size: 198432,
        altText: 'Student housing facility',
        caption: 'Comfortable student housing in Tokyo',
        uploadedBy: 'Sarah Johnson',
        uploadedAt: '2024-12-08',
        usageCount: 1
      }
    ];

    setPosts(mockPosts);
    setCategories(mockCategories);
    setTags(mockTags);
    setAuthors(mockAuthors);
    setMediaFiles(mockMediaFiles);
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
      label: 'Tags'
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
    setModalVisible(true);
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setModalVisible(true);
  };

  const handleDeletePost = (postId: string) => {
    setPosts(posts.filter(post => post.id !== postId));
    message.success('Post deleted successfully');
  };

  const handleBulkAction = (action: string) => {
    if (selectedPosts.length === 0) {
      message.warning('Please select posts first');
      return;
    }

    switch (action) {
      case 'publish':
        setPosts(posts.map(post => 
          selectedPosts.includes(post.id) 
            ? { ...post, status: 'published' as const }
            : post
        ));
        message.success(`${selectedPosts.length} posts published`);
        break;
      case 'archive':
        setPosts(posts.map(post => 
          selectedPosts.includes(post.id) 
            ? { ...post, status: 'archived' as const }
            : post
        ));
        message.success(`${selectedPosts.length} posts archived`);
        break;
      case 'delete':
        setPosts(posts.filter(post => !selectedPosts.includes(post.id)));
        message.success(`${selectedPosts.length} posts deleted`);
        break;
    }
    setSelectedPosts([]);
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
            {record.excerpt.substring(0, 60)}...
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
            onClick={() => navigate(`/blog/${record.seo.slug}`)}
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

  const renderContent = () => {
    switch (selectedMenu) {
      case 'overview':
        return renderOverview();
      case 'posts':
        return renderPosts();
      case 'categories':
        return <div>Categories Management (Coming Soon)</div>;
      case 'tags':
        return <div>Tags Management (Coming Soon)</div>;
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
          <Title level={3} style={{ margin: 0 }}>
            {menuItems.find(item => item.key === selectedMenu)?.label}
          </Title>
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

      {/* Post Editor Modal - Placeholder for now */}
      <Modal
        title={editingPost ? 'Edit Post' : 'Create New Post'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        width={1000}
        footer={[
          <Button key="draft" icon={<SaveOutlined />}>
            Save as Draft
          </Button>,
          <Button key="schedule" icon={<ScheduleOutlined />}>
            Schedule
          </Button>,
          <Button key="publish" type="primary" icon={<SendOutlined />}>
            Publish
          </Button>
        ]}
      >
        <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text type="secondary">Rich Text Editor will be implemented here</Text>
        </div>
      </Modal>
    </Layout>
  );
};

export default NewsBlogDashboard; 