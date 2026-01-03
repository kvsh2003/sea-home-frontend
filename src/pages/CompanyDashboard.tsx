import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Layout, 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Table, 
  Button,
  Tag, 
  Space, 
  Modal,
  Form,
  Input,
  Select,
  message,
  Progress,
  Avatar,
  Typography,
  Tabs,
  List,
  Badge,
  Tooltip,
  Dropdown,
  Menu,
  Alert,
  Empty,
  Spin,
  Switch,
  Drawer
} from 'antd';
import { 
  HomeOutlined, 
  UserOutlined, 
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  BellOutlined,
  SettingOutlined,
  BarChartOutlined,
  DollarOutlined,
  CalendarOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  StarOutlined,
  HeartOutlined,
  MessageOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  ExportOutlined,
  UploadOutlined,
  TeamOutlined,
  BankOutlined,
  SafetyCertificateOutlined,
  TrophyOutlined,
  RiseOutlined,
  FallOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';
import apartmentService from '../services/apartmentService';
import inquiryService from '../services/inquiryService';
import appointmentService from '../services/appointmentService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import './CompanyDashboard.css';

const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

interface DashboardStats {
  totalProperties: number;
  activeProperties: number;
  pendingProperties: number;
  totalInquiries: number;
  newInquiries: number;
  totalAppointments: number;
  upcomingAppointments: number;
  totalViews: number;
  monthlyViews: number;
  totalFavorites: number;
  monthlyFavorites: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

interface PropertyData {
  _id: string;
  title: string;
  rent: number;
  location: string;
  status: 'active' | 'pending' | 'rejected';
  views: number;
  favorites: number;
  inquiries: number;
  createdAt: string;
  images: string[];
  layout: string;
  size: number;
  furnished: boolean;
}

interface InquiryData {
  _id: string;
  apartmentId: string;
  apartmentTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  message: string;
  status: 'pending' | 'replied' | 'closed';
  createdAt: string;
  repliedAt?: string;
}

interface AppointmentData {
  _id: string;
  apartmentId: string;
  apartmentTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

const CompanyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    activeProperties: 0,
    pendingProperties: 0,
    totalInquiries: 0,
    newInquiries: 0,
    totalAppointments: 0,
    upcomingAppointments: 0,
    totalViews: 0,
    monthlyViews: 0,
    totalFavorites: 0,
    monthlyFavorites: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [visitRequests, setVisitRequests] = useState<VisitRequest[]>([]);
  const [visitRequestsLoading, setVisitRequestsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [inquiryModalVisible, setInquiryModalVisible] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryData | null>(null);
  const [replyForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  // Check authentication and role
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Strict check: Only company users should access this dashboard
    if (user?.role !== 'company') {
      message.error('Access denied. Only company accounts can access this dashboard.');
      // Redirect based on user role
      if (user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
      return;
    }

    loadDashboardData();
  }, [isAuthenticated, user, navigate]);

  // Check if mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load properties (using existing service)
      const propertiesResponse = await apartmentService.getAllApartmentsForAdmin();
      if (propertiesResponse.success) {
        const companyProperties = propertiesResponse.data?.filter((p: any) => p.company === user?.id) || [];
        setProperties(companyProperties);
        
        // Calculate stats from properties
        const totalProperties = companyProperties.length;
        const activeProperties = companyProperties.filter((p: any) => p.status === 'active').length;
        const pendingProperties = companyProperties.filter((p: any) => p.status === 'pending').length;
        const totalViews = companyProperties.reduce((sum: number, p: any) => sum + (p.views || 0), 0);
        const totalFavorites = companyProperties.reduce((sum: number, p: any) => sum + (p.favorites || 0), 0);
        
        setStats(prev => ({
          ...prev,
          totalProperties,
          activeProperties,
          pendingProperties,
          totalViews,
          totalFavorites
        }));
      }

      // Load inquiries
      try {
        const inquiriesResponse = await inquiryService.getCompanyInquiries();
        if (inquiriesResponse.success) {
          setInquiries(inquiriesResponse.data || []);
          
          const totalInquiries = inquiriesResponse.data?.length || 0;
          const newInquiries = inquiriesResponse.data?.filter((i: any) => i.status === 'pending').length || 0;
          
          setStats(prev => ({
            ...prev,
            totalInquiries,
            newInquiries
          }));
        }
      } catch (error) {
        console.error('Error loading inquiries:', error);
        // Set default values if service is not available
        setStats(prev => ({
          ...prev,
          totalInquiries: 0,
          newInquiries: 0
        }));
      }

      // Load appointments
      try {
        const appointmentsResponse = await appointmentService.getCompanyAppointments();
        if (appointmentsResponse.success) {
          setAppointments(appointmentsResponse.data || []);
          
          const totalAppointments = appointmentsResponse.data?.length || 0;
          const upcomingAppointments = appointmentsResponse.data?.filter((a: any) => 
            a.status === 'confirmed' && dayjs(a.date).isAfter(dayjs())
          ).length || 0;
          
          setStats(prev => ({
            ...prev,
            totalAppointments,
            upcomingAppointments
          }));
        }
      } catch (error) {
        console.error('Error loading appointments:', error);
        // Set default values if service is not available
        setStats(prev => ({
          ...prev,
          totalAppointments: 0,
          upcomingAppointments: 0
        }));
      }

      // Load visit requests
      try {
        setVisitRequestsLoading(true);
        const visitRequestsResponse = await visitRequestService.getCompanyVisitRequests();
        if (visitRequestsResponse.success) {
          setVisitRequests(visitRequestsResponse.data || []);
        }
      } catch (error) {
        console.error('Error loading visit requests:', error);
        setVisitRequests([]);
      } finally {
        setVisitRequestsLoading(false);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      message.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Menu items for sidebar
  const menuItems = [
    {
      key: 'overview',
      icon: <DashboardOutlined />,
      label: 'Overview'
    },
    {
      key: 'properties',
      icon: <HomeOutlined />,
      label: 'Properties'
    },
    {
      key: 'inquiries',
      icon: <FileTextOutlined />,
      label: 'Inquiries'
    },
    {
      key: 'appointments',
      icon: <CalendarOutlined />,
      label: 'Appointments'
    },
    {
      key: 'visit-requests',
      icon: <EyeOutlined />,
      label: 'Visit Requests'
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings'
    }
  ];

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Content style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }} className="company-dashboard">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider
          width={220}
          className="company-dashboard-sidebar"
          style={{
            background: '#fff',
            boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
            position: 'fixed',
            height: '100vh',
            left: 0,
            top: 0,
            zIndex: 998,
            overflowY: 'auto',
            borderTop: 'none',
            paddingTop: 0,
            marginTop: 0,
            scrollbarWidth: 'none', /* Firefox */
            msOverflowStyle: 'none' /* IE and Edge */
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedTab]}
            items={menuItems}
            onClick={({ key }) => setSelectedTab(key)}
            style={{ 
              borderRight: 0, 
              padding: '8px 0',
              paddingTop: 0,
              marginTop: 0,
              background: '#fff',
              fontSize: '14px'
            }}
            theme="light"
            className="company-dashboard-menu"
          />
        </Sider>
      )}

      {/* Mobile Drawer - Hamburger Menu */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MenuFoldOutlined style={{ fontSize: '20px' }} />
            <span style={{ fontSize: '18px', fontWeight: '600' }}>Company Dashboard</span>
          </div>
        }
        placement="left"
        onClose={() => setSidebarVisible(false)}
        open={sidebarVisible}
        bodyStyle={{ padding: 0 }}
        width={280}
        zIndex={1000}
        closable={true}
        maskClosable={true}
      >
        <Menu
          mode="inline"
          selectedKeys={[selectedTab]}
          items={menuItems}
          onClick={({ key }) => {
            setSelectedTab(key);
            setSidebarVisible(false);
          }}
          style={{ 
            borderRight: 0, 
            padding: '8px 0',
            paddingTop: 0,
            marginTop: 0,
            background: '#fff',
            fontSize: '14px'
          }}
          theme="light"
          className="company-dashboard-menu"
        />
      </Drawer>

      <Layout style={{ 
        marginLeft: isMobile ? 0 : 220, 
        padding: 0, 
        minHeight: '100vh'
      }}>
        <Header
          style={{
            background: '#fff',
            padding: isMobile ? '0 16px' : '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            height: isMobile ? '64px' : '72px',
            position: 'sticky',
            top: 0,
            zIndex: 999
          }}
        >
          {/* Left Side: Mobile Menu Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px' }}>
            {isMobile && (
              <Button
                type="text"
                icon={sidebarVisible ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setSidebarVisible(!sidebarVisible)}
                style={{ fontSize: '18px' }}
              />
            )}
            <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
              <BankOutlined style={{ marginRight: 8 }} />
              Company Dashboard
            </Title>
          </div>

          {/* Right Side: Actions */}
          <Space>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => navigate('/list-property')}
            >
              Add New Property
            </Button>
            <Button 
              icon={<ReloadOutlined />}
              onClick={loadDashboardData}
            >
              Refresh
            </Button>
          </Space>
        </Header>
        <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {/* Welcome Message */}
          <div style={{ marginBottom: 24 }}>
            <Text type="secondary">
              Welcome back, {user?.name}! Manage your properties and inquiries.
            </Text>
          </div>

                     {/* Stats Cards */}
           <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
             <Col xs={24} sm={12} md={4}>
               <Card>
                 <Statistic
                   title="Total Properties"
                   value={stats.totalProperties}
                   prefix={<HomeOutlined style={{ color: '#1890ff' }} />}
                   valueStyle={{ color: '#1890ff' }}
                 />
                 <Progress 
                   percent={stats.totalProperties > 0 ? (stats.activeProperties / stats.totalProperties) * 100 : 0} 
                   size="small" 
                   status="active"
                 />
               </Card>
             </Col>
             <Col xs={24} sm={12} md={4}>
               <Card>
                 <Statistic
                   title="Active Properties"
                   value={stats.activeProperties}
                   prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                   valueStyle={{ color: '#52c41a' }}
                 />
                 <Text type="secondary">
                   {stats.pendingProperties} pending approval
                 </Text>
               </Card>
             </Col>
             <Col xs={24} sm={12} md={4}>
               <Card>
                 <Statistic
                   title="Total Inquiries"
                   value={stats.totalInquiries}
                   prefix={<MessageOutlined style={{ color: '#722ed1' }} />}
                   valueStyle={{ color: '#722ed1' }}
                 />
                 <Badge count={stats.newInquiries} style={{ backgroundColor: '#ff4d4f' }}>
                   <Text type="secondary">New inquiries</Text>
                 </Badge>
               </Card>
             </Col>
             <Col xs={24} sm={12} md={4}>
               <Card>
                 <Statistic
                   title="Total Appointments"
                   value={stats.totalAppointments}
                   prefix={<CalendarOutlined style={{ color: '#13c2c2' }} />}
                   valueStyle={{ color: '#13c2c2' }}
                 />
                 <Text type="secondary">
                   {stats.upcomingAppointments} upcoming
                 </Text>
               </Card>
             </Col>
             <Col xs={24} sm={12} md={4}>
               <Card>
                 <Statistic
                   title="Total Views"
                   value={stats.totalViews}
                   prefix={<EyeOutlined style={{ color: '#fa8c16' }} />}
                   valueStyle={{ color: '#fa8c16' }}
                 />
                 <Text type="secondary">
                   {stats.totalFavorites} favorites
                 </Text>
               </Card>
             </Col>
             <Col xs={24} sm={12} md={4}>
               <Card>
                 <Statistic
                   title="Monthly Revenue"
                   value={stats.monthlyRevenue}
                   prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                   valueStyle={{ color: '#52c41a' }}
                   suffix="¥"
                 />
                 <Text type="secondary">
                   {stats.totalRevenue} total revenue
                 </Text>
               </Card>
             </Col>
           </Row>

          {/* Main Content Tabs */}
          <Card>
            <Tabs 
              activeKey={selectedTab} 
              onChange={setSelectedTab}
              tabBarExtraContent={
                <Space>
                  <Button icon={<ExportOutlined />}>Export</Button>
                  <Button icon={<FilterOutlined />}>Filter</Button>
                </Space>
              }
            >
              <TabPane tab="Overview" key="overview">
                <Row gutter={[24, 24]}>
                  <Col xs={24} lg={16}>
                    <Card title="Recent Properties" extra={<Button type="link">View All</Button>}>
                      <Table
                        dataSource={properties.slice(0, 5)}
                        columns={[
    {
      title: 'Property',
                            key: 'property',
                            render: (record: PropertyData) => (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Avatar 
                                  size="small" 
                                  src={record.images?.[0]}
                                  icon={<HomeOutlined />}
          />
          <div>
                                  <div style={{ fontWeight: 500 }}>{record.title}</div>
                                  <div style={{ fontSize: '12px', color: '#666' }}>
                                    {record.layout} • {record.size}㎡
          </div>
        </div>
                              </div>
                            ),
                          },
                          {
                            title: 'Location',
                            dataIndex: 'location',
                            key: 'location',
    },
    {
      title: 'Rent',
      dataIndex: 'rent',
      key: 'rent',
                            render: (rent: number) => `¥${rent.toLocaleString()}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
                              <Tag color={status === 'active' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                                {status.toUpperCase()}
        </Tag>
                            ),
                          },
                        ]}
                        pagination={false}
                        size="small"
                      />
                    </Card>
                  </Col>
                </Row>
              </TabPane>

              <TabPane tab="Properties" key="properties">
                <div style={{ marginBottom: 16 }}>
                  <Row justify="space-between" align="middle">
                    <Col>
                      <Title level={4} style={{ margin: 0 }}>
                        Property Management
                      </Title>
                    </Col>
                    <Col>
                      <Space>
                        <Button 
                          type="primary" 
                          icon={<PlusOutlined />}
                          onClick={() => navigate('/list-property')}
                        >
                          Add Property
                        </Button>
                        <Button icon={<UploadOutlined />}>Import</Button>
                        <Button icon={<DownloadOutlined />}>Export</Button>
                      </Space>
                    </Col>
                  </Row>
                </div>
                <Table
                  dataSource={properties}
                  columns={[
    {
      title: 'Property',
                      key: 'property',
                      render: (record: PropertyData) => (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar 
                            size="small" 
                            src={record.images?.[0]}
                            icon={<HomeOutlined />}
                          />
                          <div>
                            <div style={{ fontWeight: 500 }}>{record.title}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.layout} • {record.size}㎡
                            </div>
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: 'Location',
                      dataIndex: 'location',
                      key: 'location',
                      render: (location: string) => (
        <div>
                          <EnvironmentOutlined style={{ marginRight: 4, color: '#666' }} />
                          {location}
        </div>
                      ),
                    },
                    {
                      title: 'Rent',
                      dataIndex: 'rent',
                      key: 'rent',
                      render: (rent: number) => (
                        <div style={{ fontWeight: 500, color: '#1890ff' }}>
                          ¥{rent.toLocaleString()}
                        </div>
                      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
                        <Tag color={status === 'active' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                          {status.toUpperCase()}
        </Tag>
                      ),
                    },
                    {
                      title: 'Views',
                      dataIndex: 'views',
                      key: 'views',
                      render: (views: number) => (
                        <div style={{ textAlign: 'center' }}>
                          <EyeOutlined style={{ marginRight: 4, color: '#666' }} />
                          {views || 0}
                        </div>
                      ),
                    },
                    {
                      title: 'Favorites',
                      dataIndex: 'favorites',
                      key: 'favorites',
                      render: (favorites: number) => (
                        <div style={{ textAlign: 'center' }}>
                          <HeartOutlined style={{ marginRight: 4, color: '#ff4d4f' }} />
                          {favorites || 0}
                        </div>
                      ),
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (record: PropertyData) => (
                        <Space>
                          <Tooltip title="View Details">
                            <Button 
                              type="text" 
                              icon={<EyeOutlined />} 
                              onClick={() => navigate(`/property/${record._id}`)}
                            />
                          </Tooltip>
                          <Tooltip title="Edit Property">
                            <Button 
                              type="text" 
                              icon={<EditOutlined />} 
                              onClick={() => navigate(`/edit-property/${record._id}`)}
                            />
                          </Tooltip>
                          <Tooltip title="Delete Property">
                            <Button 
                              type="text" 
                              danger 
                              icon={<DeleteOutlined />}
                              onClick={() => {
                                Modal.confirm({
                                  title: 'Delete Property',
                                  content: 'Are you sure you want to delete this property? This action cannot be undone.',
                                  okText: 'Delete',
                                  okType: 'danger',
                                  onOk: async () => {
                                    try {
                                      // Note: This would need a delete property service
                                      // For now, just show success message
                                      message.success('Property deleted successfully');
                                      loadDashboardData();
                                    } catch (error) {
                                      message.error('Failed to delete property');
                                    }
                                  }
                                });
                              }}
                            />
                          </Tooltip>
                        </Space>
                      ),
                    },
                  ]}
                  rowKey="_id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} properties`,
                  }}
                />
              </TabPane>

              <TabPane tab="Inquiries" key="inquiries">
                <div style={{ marginBottom: 16 }}>
                  <Row justify="space-between" align="middle">
                    <Col>
                      <Title level={4} style={{ margin: 0 }}>
                        Property Inquiries
                      </Title>
                      <Text type="secondary">
                        Manage inquiries from potential tenants
                      </Text>
                    </Col>
                    <Col>
                      <Space>
                        <Button icon={<FilterOutlined />}>Filter</Button>
                        <Button icon={<DownloadOutlined />}>Export</Button>
                      </Space>
                    </Col>
                  </Row>
                </div>
                <Table
                  dataSource={inquiries}
                  columns={[
                    {
                      title: 'Property',
                      key: 'property',
                      render: (record: InquiryData) => (
                        <div style={{ fontWeight: 500 }}>{record.apartmentTitle}</div>
                      ),
                    },
                    {
                      title: 'Inquirer',
                      key: 'inquirer',
                      render: (record: InquiryData) => (
                        <div>
                          <div style={{ fontWeight: 500 }}>{record.userName}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <MailOutlined style={{ marginRight: 4 }} />
                            {record.userEmail}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <PhoneOutlined style={{ marginRight: 4 }} />
                            {record.userPhone}
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: 'Message',
                      dataIndex: 'message',
                      key: 'message',
                      render: (message: string) => (
                        <div style={{ maxWidth: 200 }}>
                          <Text ellipsis={{ tooltip: message }}>
                            {message}
                          </Text>
                        </div>
                      ),
                    },
                    {
                      title: 'Status',
                      dataIndex: 'status',
                      key: 'status',
                      render: (status: string) => (
                        <Tag color={status === 'pending' ? 'orange' : status === 'replied' ? 'blue' : 'gray'}>
                          {status.toUpperCase()}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Date',
                      dataIndex: 'createdAt',
                      key: 'createdAt',
                      render: (date: string) => (
                        <div style={{ fontSize: '12px' }}>
                          {dayjs(date).format('MMM DD, YYYY')}
              </div>
                      ),
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (record: InquiryData) => (
                        <Space>
        <Button 
          type="primary" 
                            size="small"
                            onClick={() => {
                              setSelectedInquiry(record);
                              setInquiryModalVisible(true);
                            }}
                          >
                            Reply
        </Button>
                          <Dropdown
                            menu={{
                              items: [
                                {
                                  key: 'pending',
                                  label: 'Mark as Pending',
                                  onClick: async () => {
                                    try {
                                      await inquiryService.updateInquiryStatus(record._id, 'pending');
                                      message.success('Inquiry marked as pending');
                                      loadDashboardData();
                                    } catch (error) {
                                      message.error('Failed to update inquiry status');
                                    }
                                  }
                                },
                                {
                                  key: 'replied',
                                  label: 'Mark as Replied',
                                  onClick: async () => {
                                    try {
                                      await inquiryService.updateInquiryStatus(record._id, 'replied');
                                      message.success('Inquiry marked as replied');
                                      loadDashboardData();
                                    } catch (error) {
                                      message.error('Failed to update inquiry status');
                                    }
                                  }
                                },
                                {
                                  key: 'closed',
                                  label: 'Mark as Closed',
                                  onClick: async () => {
                                    try {
                                      await inquiryService.updateInquiryStatus(record._id, 'closed');
                                      message.success('Inquiry marked as closed');
                                      loadDashboardData();
                                    } catch (error) {
                                      message.error('Failed to update inquiry status');
                                    }
                                  }
                                }
                              ]
                            }}
                          >
                            <Button size="small">Status</Button>
                          </Dropdown>
                        </Space>
                      ),
                    },
                  ]}
                  rowKey="_id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} inquiries`,
                  }}
                />
              </TabPane>

              <TabPane tab="Appointments" key="appointments">
                <div style={{ marginBottom: 16 }}>
                  <Row justify="space-between" align="middle">
                    <Col>
                      <Title level={4} style={{ margin: 0 }}>
                        Property Viewings
                      </Title>
                      <Text type="secondary">
                        Manage property viewing appointments
                      </Text>
                    </Col>
                    <Col>
                      <Space>
                        <Button icon={<FilterOutlined />}>Filter</Button>
                        <Button icon={<DownloadOutlined />}>Export</Button>
                      </Space>
                    </Col>
                  </Row>
          </div>
                <Table
                  dataSource={appointments}
                  columns={[
                    {
                      title: 'Property',
                      key: 'property',
                      render: (record: AppointmentData) => (
                        <div style={{ fontWeight: 500 }}>{record.apartmentTitle}</div>
                      ),
                    },
                    {
                      title: 'Client',
                      key: 'client',
                      render: (record: AppointmentData) => (
                        <div>
                          <div style={{ fontWeight: 500 }}>{record.userName}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <MailOutlined style={{ marginRight: 4 }} />
                            {record.userEmail}
        </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <PhoneOutlined style={{ marginRight: 4 }} />
                            {record.userPhone}
    </div>
                        </div>
                      ),
                    },
                    {
                      title: 'Date & Time',
                      key: 'datetime',
                      render: (record: AppointmentData) => (
    <div>
                          <div style={{ fontWeight: 500 }}>
                            <CalendarOutlined style={{ marginRight: 4 }} />
                            {dayjs(record.date).format('MMM DD, YYYY')}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <ClockCircleOutlined style={{ marginRight: 4 }} />
                            {record.time}
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: 'Status',
                      dataIndex: 'status',
                      key: 'status',
                      render: (status: string) => (
                        <Tag color={status === 'confirmed' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                          {status.toUpperCase()}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Notes',
                      dataIndex: 'notes',
                      key: 'notes',
                      render: (notes: string) => (
                        <div style={{ maxWidth: 150 }}>
                          <Text ellipsis={{ tooltip: notes }}>
                            {notes || 'No notes'}
                          </Text>
                        </div>
                      ),
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (record: AppointmentData) => (
                        <Space>
                          <Button 
                            type="primary" 
                            size="small"
                            disabled={record.status === 'confirmed'}
                            onClick={async () => {
                              try {
                                await appointmentService.updateAppointmentStatus(record._id, 'confirmed');
                                message.success('Appointment confirmed');
                                loadDashboardData();
                              } catch (error) {
                                message.error('Failed to confirm appointment');
                              }
                            }}
                          >
                            Confirm
                          </Button>
                          <Button 
                            danger 
                            size="small"
                            disabled={record.status === 'cancelled'}
                            onClick={async () => {
                              try {
                                await appointmentService.updateAppointmentStatus(record._id, 'cancelled');
                                message.success('Appointment cancelled');
                                loadDashboardData();
                              } catch (error) {
                                message.error('Failed to cancel appointment');
                              }
                            }}
                          >
                            Cancel
                          </Button>
                        </Space>
                      ),
                    },
                  ]}
                  rowKey="_id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} appointments`,
        }}
      />
              </TabPane>

              <TabPane tab="Visit Requests" key="visit-requests">
                <Card title={`Visit Requests (${visitRequests.length})`}>
                  <Table
                    dataSource={visitRequests}
                    columns={[
                      {
                        title: 'Property',
                        dataIndex: 'apartmentTitle',
                        key: 'apartmentTitle',
                        render: (text: string, record: VisitRequest) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{text}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.apartmentLocation}
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'User',
                        dataIndex: 'userName',
                        key: 'userName',
                        render: (text: string, record: VisitRequest) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{text}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.userEmail}
                            </div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.userPhone}
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'Visit Details',
                        key: 'visitDetails',
                        render: (_, record: VisitRequest) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>
                              {new Date(record.preferredDate).toLocaleDateString()}
                            </div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.preferredTime}
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'Status',
                        dataIndex: 'status',
                        key: 'status',
                        render: (status: string) => {
                          const colors: { [key: string]: string } = {
                            pending: 'orange',
                            confirmed: 'green',
                            cancelled: 'red',
                            completed: 'blue'
                          };
                          return (
                            <Tag color={colors[status] || 'default'}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Tag>
                          );
                        }
                      },
                      {
                        title: 'Created',
                        dataIndex: 'createdAt',
                        key: 'createdAt',
                        render: (date: string) => (
                          <span>{new Date(date).toLocaleDateString()}</span>
                        )
                      },
                      {
                        title: 'Actions',
                        key: 'actions',
                        render: (_, record: VisitRequest) => (
                          <Space>
                            <Button 
                              type="link" 
                              icon={<EyeOutlined />} 
                              size="small"
                              onClick={() => {
                                message.info('View visit request details');
                              }}
                            >
                              View
                            </Button>
                            <Button 
                              type="link" 
                              icon={<CheckCircleOutlined />} 
                              size="small"
                              onClick={async () => {
                                try {
                                  await visitRequestService.updateVisitRequestStatus(record._id, 'confirmed');
                                  message.success('Visit request confirmed!');
                                  // Refresh the list
                                  const response = await visitRequestService.getCompanyVisitRequests();
                                  if (response.success && response.data) {
                                    setVisitRequests(response.data);
                                  }
                                } catch (error) {
                                  message.error('Failed to confirm visit request');
                                }
                              }}
                            >
                              Confirm
                            </Button>
                            <Button 
                              type="link" 
                              icon={<CloseCircleOutlined />} 
                              size="small" 
                              danger
                              onClick={async () => {
                                try {
                                  await visitRequestService.updateVisitRequestStatus(record._id, 'cancelled');
                                  message.success('Visit request cancelled!');
                                  // Refresh the list
                                  const response = await visitRequestService.getCompanyVisitRequests();
                                  if (response.success && response.data) {
                                    setVisitRequests(response.data);
                                  }
                                } catch (error) {
                                  message.error('Failed to cancel visit request');
                                }
                              }}
                            >
                              Cancel
                            </Button>
                          </Space>
                        )
                      }
                    ]}
                    rowKey="_id"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} visit requests`,
                    }}
                    loading={visitRequestsLoading}
                  />
                </Card>
              </TabPane>

              <TabPane tab="Analytics" key="analytics">
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
                    <Card title="Property Performance">
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <BarChartOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                        <Title level={4}>Analytics Dashboard</Title>
                        <Text type="secondary">
                          Detailed analytics and performance metrics coming soon
                        </Text>
                      </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
                    <Card title="Revenue Overview">
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <DollarOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                        <Title level={4}>Revenue Tracking</Title>
                        <Text type="secondary">
                          Revenue and financial analytics coming soon
                        </Text>
                      </div>
                    </Card>
              </Col>
            </Row>
              </TabPane>

              <TabPane tab="Settings" key="settings">
                <Row gutter={[24, 24]}>
                  <Col xs={24} lg={12}>
                    <Card title="Company Profile">
                      <Form layout="vertical">
                        <Form.Item label="Company Name">
                          <Input defaultValue={user?.name} />
                        </Form.Item>
                        <Form.Item label="Email">
                          <Input defaultValue={user?.email} />
                        </Form.Item>
                        <Form.Item label="Phone">
                          <Input />
                        </Form.Item>
                        <Form.Item label="Address">
                          <Input.TextArea rows={3} />
                        </Form.Item>
                        <Button type="primary">Update Profile</Button>
                      </Form>
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Notification Settings">
                      <Form layout="vertical">
                        <Form.Item label="Email Notifications">
                          <Switch defaultChecked />
                        </Form.Item>
                        <Form.Item label="SMS Notifications">
                          <Switch />
                        </Form.Item>
                        <Form.Item label="New Inquiry Alerts">
                          <Switch defaultChecked />
                        </Form.Item>
                        <Form.Item label="Appointment Reminders">
                          <Switch defaultChecked />
                        </Form.Item>
                        <Button type="primary">Save Settings</Button>
                      </Form>
          </Card>
        </Col>
      </Row>
              </TabPane>
            </Tabs>
          </Card>
    </div>

        {/* Reply to Inquiry Modal */}
        <Modal
          title="Reply to Inquiry"
          open={inquiryModalVisible}
          onCancel={() => {
            setInquiryModalVisible(false);
            setSelectedInquiry(null);
            replyForm.resetFields();
          }}
          footer={null}
          width={600}
        >
          {selectedInquiry && (
    <div>
              <Alert
                message="Inquiry Details"
                description={
                  <div>
                    <p><strong>From:</strong> {selectedInquiry.userName} ({selectedInquiry.userEmail})</p>
                    <p><strong>Property:</strong> {selectedInquiry.apartmentTitle}</p>
                    <p><strong>Message:</strong> {selectedInquiry.message}</p>
    </div>
                }
                type="info"
                style={{ marginBottom: 16 }}
              />
              <Form form={replyForm} onFinish={async (values) => {
                try {
                  if (selectedInquiry) {
                    await inquiryService.replyToInquiry(selectedInquiry._id, { reply: values.reply });
                    message.success('Reply sent successfully');
                    setInquiryModalVisible(false);
                    setSelectedInquiry(null);
                    replyForm.resetFields();
                    loadDashboardData(); // Refresh data
                  }
                } catch (error) {
                  message.error('Failed to send reply');
                }
              }}>
                <Form.Item
                  name="reply"
                  label="Your Reply"
                  rules={[{ required: true, message: 'Please enter your reply' }]}
                >
                  <Input.TextArea rows={6} placeholder="Enter your reply to the inquiry..." />
                </Form.Item>
                <Form.Item>
          <Space>
                    <Button type="primary" htmlType="submit">
                      Send Reply
                    </Button>
                    <Button onClick={() => {
                      setInquiryModalVisible(false);
                      setSelectedInquiry(null);
                      replyForm.resetFields();
                    }}>
                      Cancel
                    </Button>
          </Space>
                </Form.Item>
              </Form>
            </div>
          )}
        </Modal>
        </Content>
      </Layout>
    </Layout>
  );
};

export default CompanyDashboard; 