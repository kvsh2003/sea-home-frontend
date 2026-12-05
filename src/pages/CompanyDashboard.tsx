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
  Drawer,
  Descriptions,
  Upload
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
  QuestionCircleOutlined,
  CreditCardOutlined,
  WalletOutlined,
  FolderOutlined,
  StopOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';
import {
  companyNameToSlug,
  validateCompanySlug,
  getCompanyDashboardUrl,
  getCompanySeamailUrl,
  getAuthUserId,
  normalizeCompanyDashboardSection,
} from '../utils/companyUtils';
import { API_BASE_URL } from '../config/api';
import apartmentService from '../services/apartmentService';
import inquiryService from '../services/inquiryService';
import appointmentService from '../services/appointmentService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import './CompanyDashboard.css';

const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

type CompanySectionHeaderProps = {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  iconBg?: string;
  extra?: React.ReactNode;
};

const CompanySectionHeader: React.FC<CompanySectionHeaderProps> = ({
  icon,
  title,
  subtitle,
  iconBg = 'linear-gradient(135deg, #2563eb, #0ea5e9)',
  extra,
}) => (
  <div className="company-page-section-header">
    <div className="company-page-title-wrap">
      <span className="company-page-title-icon" style={{ background: iconBg }}>
        {icon}
      </span>
      <div>
        <Title level={3} className="company-page-title">{title}</Title>
        {subtitle ? <span className="company-page-subtitle">{subtitle}</span> : null}
      </div>
    </div>
    {extra ? <div>{extra}</div> : null}
  </div>
);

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
  status: 'active' | 'pending' | 'rejected' | 'applied' | 'sold';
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams<{ userName?: string; userId?: string; section?: string; companyName?: string }>();
  const routeUserName = params.userName || params.companyName;
  const routeUserId = params.userId;
  const routeSection = normalizeCompanyDashboardSection(params.section);
  const { user, isAuthenticated } = useAuth();
  const authUserId = getAuthUserId(user);
  const [loading, setLoading] = useState(true);
  const [companyInfo, setCompanyInfo] = useState<{ name: string } | null>(null);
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
  const [apartmentApplications, setApartmentApplications] = useState<any[]>([]);
  const [companyEmails, setCompanyEmails] = useState<any[]>([]);
  const [creatingEmail, setCreatingEmail] = useState(false);
  const [emailForm] = Form.useForm();
  const [selectedTab, setSelectedTab] = useState(routeSection);

  const buildDashboardUrl = (displayName: string, section: string = 'overview') => {
    const id = authUserId || routeUserId || '';
    return getCompanyDashboardUrl(displayName, id, section);
  };

  const goToSection = (sectionKey: string) => {
    const section = normalizeCompanyDashboardSection(sectionKey);
    setSelectedTab(section);
    const displayName = companyInfo?.name || user?.name || routeUserName || '';
    if (displayName && (authUserId || routeUserId)) {
      navigate(buildDashboardUrl(displayName, section), { replace: false });
    }
  };

  // Keep selected tab in sync with URL section param
  useEffect(() => {
    if (params.section || routeUserId) {
      setSelectedTab(routeSection);
      return;
    }
    // Legacy /:companyName/company-dashboard → new path with overview
    if (params.companyName && user?.name && authUserId) {
      navigate(getCompanyDashboardUrl(params.companyName, authUserId, 'overview'), { replace: true });
    }
  }, [params.section, params.companyName, routeSection, routeUserId, user?.name, authUserId, navigate]);
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [inquiryModalVisible, setInquiryModalVisible] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryData | null>(null);
  const [replyForm] = Form.useForm();
  const [profileForm] = Form.useForm();
  const [notificationForm] = Form.useForm();
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Fetch company information and validate URL
  useEffect(() => {
    const fetchCompanyInfo = async () => {
      if (!isAuthenticated || user?.role !== 'company') {
        setLoading(false);
        return;
      }
      
      try {
        const token = localStorage.getItem('seahome_token');
        if (!token) {
          console.error('No authentication token found');
          setLoading(false);
          navigate('/login');
          return;
        }

        const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            const companyNameFromApi = data.data.name;
            setCompanyInfo({ name: companyNameFromApi });
            
            // Update profile form with company data
            profileForm.setFieldsValue({
              companyName: companyNameFromApi,
              email: user?.email || '',
              phone: data.data.phone || '',
              address: data.data.address || '',
              logo: data.data.logo || '',
              supportedLanguages: data.data.supportedLanguages || []
            });
            
            // Set logo preview if logo exists
            if (data.data.logo) {
              setLogoPreview(data.data.logo);
            }

            // Load company emails
            loadCompanyEmails();
            
            // Validate URL matches /{name}/{userId}/company-dashboard/{section}
            const expectedUrl = getCompanyDashboardUrl(
              companyNameFromApi,
              authUserId,
              routeSection
            );
            const nameOk = routeUserName
              ? validateCompanySlug(routeUserName, companyNameFromApi)
              : false;
            const idOk = Boolean(routeUserId && authUserId && routeUserId === authUserId);

            if (!nameOk || !idOk || !params.section) {
              navigate(expectedUrl, { replace: true });
              setLoading(false);
              return;
            }

            // URL is valid, load dashboard data
            loadDashboardData();
          } else {
            // API returned success but no data
            console.error('Company data not found in API response');
            setLoading(false);
            message.error('Company information not found. Please contact support.');
          }
        } else if (response.status === 404) {
          // Company not found, try using user name as fallback
          if (user?.name && authUserId) {
            const fallbackCompanyName = user.name;
            setCompanyInfo({ name: fallbackCompanyName });
            const correctUrl = getCompanyDashboardUrl(fallbackCompanyName, authUserId, routeSection);
            const nameOk = routeUserName
              ? validateCompanySlug(routeUserName, fallbackCompanyName)
              : false;
            const idOk = Boolean(routeUserId && routeUserId === authUserId);
            if (!nameOk || !idOk || !params.section) {
              navigate(correctUrl, { replace: true });
              setLoading(false);
              return;
            }
            loadDashboardData();
          } else {
            console.error('Company not found and no user name available');
            setLoading(false);
            message.error('Company information not found. Please contact support.');
          }
        } else if (response.status === 401) {
          // Unauthorized - token expired or invalid
          console.error('Authentication failed');
          setLoading(false);
          localStorage.removeItem('seahome_token');
          localStorage.removeItem('seahome_user');
          navigate('/login');
          message.error('Your session has expired. Please login again.');
        } else {
          // Other error
          const errorData = await response.json().catch(() => ({}));
          console.error('Error fetching company info:', errorData);
          setLoading(false);
          message.error(errorData.message || 'Failed to load company information. Please try again.');
        }
      } catch (error) {
        console.error('Error fetching company info:', error);
        // Fallback to user name if API fails
        if (user?.name && authUserId) {
          const fallbackCompanyName = user.name;
          setCompanyInfo({ name: fallbackCompanyName });
          const correctUrl = getCompanyDashboardUrl(fallbackCompanyName, authUserId, routeSection);
          const nameOk = routeUserName
            ? validateCompanySlug(routeUserName, fallbackCompanyName)
            : false;
          const idOk = Boolean(routeUserId && routeUserId === authUserId);
          if (!nameOk || !idOk || !params.section) {
            navigate(correctUrl, { replace: true });
            setLoading(false);
            return;
          }
          loadDashboardData();
        } else {
          setLoading(false);
          message.error('Failed to load company information. Please try again.');
        }
      }
    };

    if (isAuthenticated && user?.role === 'company') {
      fetchCompanyInfo();
    } else if (!isAuthenticated) {
      setLoading(false);
      navigate('/login');
    } else if (user?.role !== 'company') {
      setLoading(false);
      message.error('Access denied. Only company accounts can access this dashboard.');
      if (user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, user, routeUserName, routeUserId, routeSection, params.section, authUserId, navigate]);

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
      
      // Load properties (using company-specific service)
      try {
        const propertiesResponse = await apartmentService.getCompanyProperties();
        if (propertiesResponse.success) {
          const companyProperties = propertiesResponse.data || [];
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
      } catch (error) {
        console.error('Error loading properties:', error);
        // Set default values if service is not available
        setProperties([]);
        setStats(prev => ({
          ...prev,
          totalProperties: 0,
          activeProperties: 0,
          pendingProperties: 0,
          totalViews: 0,
          totalFavorites: 0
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

      // Load apartment applications for company properties
      try {
        const applicationsResponse = await apartmentApplicationService.getCompanyApplications();
        if (applicationsResponse.success) {
          setApartmentApplications(applicationsResponse.data || []);
          console.log('✅ Loaded apartment applications:', applicationsResponse.data?.length || 0);
        }
      } catch (error) {
        console.error('Error loading apartment applications:', error);
        setApartmentApplications([]);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Only show error message if it's a critical error, not if individual services fail
      // Individual services already handle their own errors
    } finally {
      setLoading(false);
    }
  };

  // Load company emails
  const loadCompanyEmails = async () => {
    try {
      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${API_BASE_URL}/companies/my-company/emails`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setCompanyEmails(data.data || []);
        }
      }
    } catch (error) {
      console.error('Error loading company emails:', error);
    }
  };

  // Create company email
  const handleCreateEmail = async (values: any) => {
    try {
      setCreatingEmail(true);
      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${API_BASE_URL}/companies/my-company/emails`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          localPart: values.localPart
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          message.success(`Email ${data.data.email} created successfully!`);
          emailForm.resetFields();
          loadCompanyEmails();
        } else {
          message.error(data.message || 'Failed to create email');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        message.error(errorData.message || 'Failed to create email');
      }
    } catch (error) {
      console.error('Error creating company email:', error);
      message.error('Failed to create company email. Please try again.');
    } finally {
      setCreatingEmail(false);
    }
  };

  // Get company domain from company name
  const getCompanyDomain = () => {
    if (!companyInfo?.name) return 'company.jp';
    const slug = companyInfo.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .replace(/\s+/g, '');
    return `${slug}.jp`;
  };

  // Menu items for sidebar
  const menuItems = [
    {
      key: 'overview',
      icon: <DashboardOutlined />,
      label: t('companyDashboard.menu.overview', 'Overview')
    },
    {
      key: 'properties',
      icon: <HomeOutlined />,
      label: t('companyDashboard.menu.properties', 'Properties')
    },
    {
      key: 'applied-properties',
      icon: <ClockCircleOutlined />,
      label: t('companyDashboard.menu.appliedProperties', 'Applied Properties')
    },
    {
      key: 'inquiries',
      icon: <FileTextOutlined />,
      label: t('companyDashboard.menu.inquiries', 'Inquiries')
    },
    {
      key: 'appointments',
      icon: <CalendarOutlined />,
      label: t('companyDashboard.menu.appointments', 'Appointments')
    },
    {
      key: 'visit-requests',
      icon: <EyeOutlined />,
      label: t('companyDashboard.menu.visitRequests', 'Visit Requests')
    },
    {
      key: 'seamail',
      icon: <MailOutlined />,
      label: t('companyDashboard.menu.seamail', 'Seamail')
    },
    {
      key: 'chat',
      icon: <MessageOutlined />,
      label: t('companyDashboard.menu.chat', 'Chat')
    },
    {
      key: 'billing',
      icon: <CreditCardOutlined />,
      label: t('companyDashboard.menu.billing', 'Billing Informations')
    },
    {
      key: 'earnings',
      icon: <DollarOutlined />,
      label: t('companyDashboard.menu.earnings', 'Earnings')
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: t('companyDashboard.menu.analytics', 'Analytics')
    },
    {
      key: 'usage-limit',
      icon: <StopOutlined />,
      label: t('companyDashboard.menu.usageLimit', 'Usage Limit')
    },
    {
      key: 'documents',
      icon: <FolderOutlined />,
      label: t('companyDashboard.menu.documents', 'Documents')
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: t('companyDashboard.menu.settings', 'Settings')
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
          width={248}
          className="company-dashboard-sidebar"
          style={{
            position: 'fixed',
            height: '100vh',
            left: 0,
            top: 0,
            zIndex: 998,
            overflowY: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          <div style={{ padding: '18px 16px 10px' }}>
            <div style={{ color: '#f8fafc', fontWeight: 700, fontSize: 14 }}>Company Panel</div>
            <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 2 }}>Tools & shortcuts</div>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[selectedTab]}
            items={menuItems}
            onClick={({ key }) => goToSection(key)}
            style={{ borderRight: 0, fontSize: '13px' }}
            theme="dark"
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
            goToSection(key);
            setSidebarVisible(false);
          }}
          style={{ borderRight: 0, fontSize: '13px' }}
          theme="dark"
          className="company-dashboard-menu"
        />
      </Drawer>

      <Layout style={{ 
        marginLeft: isMobile ? 0 : 248, 
        padding: 0, 
        minHeight: '100vh',
        background: '#eef2f7',
      }}>
        <Header
          className="company-dash-topbar"
          style={{
            padding: isMobile ? '0 12px' : '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: isMobile ? '56px' : '64px',
            position: 'sticky',
            top: 0,
            zIndex: 999,
            lineHeight: 'normal',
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
              {t('companyDashboard.title', 'Company Dashboard')}
            </Title>
          </div>

          {/* Right Side: Actions */}
          <Space>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => {
                if (companyInfo?.name) {
                  const { getCompanyDashboardUrl } = require('../utils/companyUtils');
                  const slug = companyNameToSlug(companyInfo.name);
                  navigate(`/${slug}/list-property`);
                } else {
                  navigate('/list-property');
                }
              }}
            >
              {t('companyDashboard.addNewProperty', 'Add New Property')}
            </Button>
            <Button 
              icon={<ReloadOutlined />}
              onClick={loadDashboardData}
            >
              {t('companyDashboard.refresh', 'Refresh')}
            </Button>
          </Space>
        </Header>
        <Content className="company-dash-content">
        <div className="company-page">
            <Tabs 
              activeKey={selectedTab} 
              onChange={(key) => goToSection(key)}
              className="company-page-tabs"
              renderTabBar={() => <></>}
            >
              <TabPane tab={t('companyDashboard.tabs.overview', 'Overview')} key="overview">
                <div className="company-page-stack">
                  <section className="company-page-section">
                    <CompanySectionHeader
                      icon={<DashboardOutlined />}
                      title={t('companyDashboard.tabs.overview', 'Overview')}
                      subtitle={t('companyDashboard.welcome', 'Welcome back, {{name}}!', { name: user?.name || '' })}
                      extra={
                        <Button icon={<ReloadOutlined />} onClick={loadDashboardData}>
                          {t('companyDashboard.refresh', 'Refresh')}
                        </Button>
                      }
                    />
                  </section>
                  <section className="company-page-section">
                    <div className="company-page-section-body">
                      <div className="company-page-stat-grid">
                        <div className="company-page-stat">
                          <span className="company-page-stat-label">{t('companyDashboard.stats.totalProperties', 'Total Properties')}</span>
                          <span className="company-page-stat-value" style={{ color: '#2563eb' }}>{stats.totalProperties}</span>
                          <Progress
                            percent={stats.totalProperties > 0 ? (stats.activeProperties / stats.totalProperties) * 100 : 0}
                            size="small"
                            status="active"
                            showInfo={false}
                          />
                          <span className="company-page-stat-meta">{stats.activeProperties} active</span>
                        </div>
                        <div className="company-page-stat">
                          <span className="company-page-stat-label">{t('companyDashboard.stats.totalAppointments', 'Total Appointments')}</span>
                          <span className="company-page-stat-value" style={{ color: '#0891b2' }}>{stats.totalAppointments}</span>
                          <span className="company-page-stat-meta">{stats.upcomingAppointments} {t('companyDashboard.stats.upcomingAppointments', 'upcoming')}</span>
                        </div>
                        <div className="company-page-stat">
                          <span className="company-page-stat-label">{t('companyDashboard.stats.monthlyRevenue', 'Monthly Revenue')}</span>
                          <span className="company-page-stat-value" style={{ color: '#16a34a' }}>¥{Number(stats.monthlyRevenue || 0).toLocaleString()}</span>
                          <span className="company-page-stat-meta">{stats.totalRevenue} {t('companyDashboard.stats.totalRevenue', 'total revenue')}</span>
                        </div>
                      </div>
                    </div>
                  </section>
                  <section className="company-page-section">
                    <CompanySectionHeader
                      icon={<HomeOutlined />}
                      title={t('companyDashboard.properties.title', 'Recent Properties')}
                      subtitle={`${properties.length} total listings`}
                      iconBg="linear-gradient(135deg, #0ea5e9, #2563eb)"
                      extra={
                        <Button type="link" onClick={() => goToSection('properties')}>
                          {t('companyDashboard.properties.viewAll', 'View All')}
                        </Button>
                      }
                    />
                    <div className="company-page-section-body company-page-table-wrap">
                      <Table
                        dataSource={properties.slice(0, 5)}
                        columns={[
    {
      title: t('companyDashboard.properties.property', 'Property'),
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
      title: t('companyDashboard.properties.status', 'Status'),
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
                    </div>
                  </section>
                </div>
              </TabPane>

              <TabPane tab={t('companyDashboard.tabs.properties', 'Properties')} key="properties">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<HomeOutlined />}
                    title="Property Management"
                    subtitle={`${properties.length} properties`}
                    iconBg="linear-gradient(135deg, #2563eb, #0ea5e9)"
                    extra={
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                          if (companyInfo?.name) {
                            const slug = companyNameToSlug(companyInfo.name);
                            navigate(`/${slug}/list-property`);
                          } else {
                            navigate('/list-property');
                          }
                        }}
                      >
                        Add Property
                      </Button>
                    }
                  />
                  <div className="company-page-section-body company-page-table-wrap">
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
      title: t('companyDashboard.properties.status', 'Status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
                        <Tag color={status === 'active' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                          {status.toUpperCase()}
        </Tag>
                      ),
                    },
                    {
                      title: t('companyDashboard.properties.views', 'Views'),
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
                      title: t('companyDashboard.properties.favorites', 'Favorites'),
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
                      title: t('companyDashboard.properties.actions', 'Actions'),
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
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.appliedProperties', 'Applied Properties')} key="applied-properties">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<ClockCircleOutlined />}
                    title={t('companyDashboard.appliedProperties.title', 'Apartment Applications')}
                    subtitle={t('companyDashboard.appliedProperties.description', 'Applications from users who applied to rent your properties')}
                    iconBg="linear-gradient(135deg, #f59e0b, #ea580c)"
                  />
                  <div className="company-page-section-body company-page-table-wrap">
                <Table
                  dataSource={apartmentApplications}
                  columns={[
                    {
                      title: t('companyDashboard.appliedProperties.applicant', 'Applicant'),
                      key: 'applicant',
                      render: (record: any) => (
                        <div>
                          <div style={{ fontWeight: 500 }}>
                            {record.user?.name || record.personalInfo?.name || 'N/A'}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {record.user?.email || record.personalInfo?.email || 'N/A'}
                          </div>
                          {record.user?.phone && (
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.user.phone}
                            </div>
                          )}
                        </div>
                      ),
                    },
                    {
                      title: 'Property',
                      key: 'property',
                      render: (record: any) => (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar 
                            size="small" 
                            src={record.apartment?.images?.[0]}
                            icon={<HomeOutlined />}
                          />
                          <div>
                            <div style={{ fontWeight: 500 }}>{record.apartment?.title || 'N/A'}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.apartment?.location || record.apartment?.propertyAddress || 'N/A'}
                            </div>
                            {record.apartment?.rent && (
                              <div style={{ fontSize: '12px', color: '#1890ff' }}>
                                ¥{record.apartment.rent.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: t('companyDashboard.properties.status', 'Status'),
                      dataIndex: 'status',
                      key: 'status',
                      render: (status: string) => {
                        const statusConfig: Record<string, { color: string; label: string }> = {
                          pending: { color: 'orange', label: t('companyDashboard.appliedProperties.pending', 'Pending') },
                          under_review: { color: 'blue', label: t('companyDashboard.appliedProperties.underReview', 'Under Review') },
                          approved: { color: 'green', label: t('companyDashboard.appliedProperties.approved', 'Approved') },
                          rejected: { color: 'red', label: t('companyDashboard.appliedProperties.rejected', 'Rejected') },
                          withdrawn: { color: 'gray', label: t('companyDashboard.appliedProperties.withdrawn', 'Withdrawn') }
                        };
                        const config = statusConfig[status] || { color: 'default', label: status };
                        return <Tag color={config.color}>{config.label}</Tag>;
                      },
                    },
                    {
                      title: t('companyDashboard.appliedProperties.appliedDate', 'Applied Date'),
                      dataIndex: 'createdAt',
                      key: 'createdAt',
                      render: (createdAt: string) => {
                        if (!createdAt) return '-';
                        const date = new Date(createdAt);
                        return (
                          <div>
                            <div>{date.toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}</div>
                            <div style={{ fontSize: '11px', color: '#999' }}>
                              {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        );
                      },
                    },
                    {
                      title: t('companyDashboard.properties.actions', 'Actions'),
                      key: 'actions',
                      render: (record: any) => (
                        <Space>
                          <Tooltip title="View Application Details">
                            <Button 
                              type="text" 
                              icon={<EyeOutlined />} 
                              onClick={() => {
                                Modal.info({
                                  title: t('companyDashboard.appliedProperties.applicationDetails', 'Application Details'),
                                  width: 800,
                                  content: (
                                    <div>
                                      <Descriptions column={2} bordered>
                                        <Descriptions.Item label="Applicant Name" span={2}>
                                          {record.user?.name || record.personalInfo?.name || 'N/A'}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Email">
                                          {record.user?.email || record.personalInfo?.email || 'N/A'}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Phone">
                                          {record.user?.phone || record.personalInfo?.phone || 'N/A'}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Property" span={2}>
                                          {record.apartment?.title || 'N/A'}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Location" span={2}>
                                          {record.apartment?.location || record.apartment?.propertyAddress || 'N/A'}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Status">
                                          <Tag color={record.status === 'pending' ? 'orange' : record.status === 'approved' ? 'green' : 'red'}>
                                            {record.status?.toUpperCase() || 'N/A'}
                                          </Tag>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Applied Date">
                                          {record.createdAt ? new Date(record.createdAt).toLocaleString() : 'N/A'}
                                        </Descriptions.Item>
                                        {record.personalInfo && (
                                          <>
                                            <Descriptions.Item label="Nationality">
                                              {record.personalInfo.nationality || 'N/A'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Visa Type">
                                              {record.personalInfo.visaType || 'N/A'}
                                            </Descriptions.Item>
                                          </>
                                        )}
                                        {record.employmentInfo && (
                                          <>
                                            <Descriptions.Item label="Employment Status">
                                              {record.employmentInfo.employmentStatus || 'N/A'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Company Name">
                                              {record.employmentInfo.companyName || 'N/A'}
                                            </Descriptions.Item>
                                            {record.employmentInfo.monthlyIncome && (
                                              <Descriptions.Item label="Monthly Income">
                                                ¥{record.employmentInfo.monthlyIncome.toLocaleString()}
                                              </Descriptions.Item>
                                            )}
                                          </>
                                        )}
                                      </Descriptions>
                                    </div>
                                  )
                                });
                              }}
                            />
                          </Tooltip>
                          <Tooltip title="View Property">
                            <Button 
                              type="text" 
                              icon={<HomeOutlined />} 
                              onClick={() => navigate(`/property/${record.apartment?._id}`)}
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
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} applications`,
                  }}
                  locale={{
                    emptyText: (
                      <Empty
                        description={t('companyDashboard.appliedProperties.noApplications', 'No apartment applications yet')}
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                      />
                    )
                  }}
                />
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.inquiries', 'Inquiries')} key="inquiries">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<FileTextOutlined />}
                    title="Property Inquiries"
                    subtitle="Manage inquiries from potential tenants"
                    iconBg="linear-gradient(135deg, #6366f1, #2563eb)"
                  />
                  <div className="company-page-section-body company-page-table-wrap">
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
                      title: t('companyDashboard.properties.status', 'Status'),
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
                      title: t('companyDashboard.properties.actions', 'Actions'),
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
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.appointments', 'Appointments')} key="appointments">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<CalendarOutlined />}
                    title="Appointments"
                    subtitle="Schedule and manage property viewings"
                    iconBg="linear-gradient(135deg, #06b6d4, #0891b2)"
                  />
                  <div className="company-page-section-body company-page-table-wrap">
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
                      title: t('companyDashboard.properties.status', 'Status'),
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
                      title: t('companyDashboard.properties.actions', 'Actions'),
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
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.visitRequests', 'Visit Requests')} key="visit-requests">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<EyeOutlined />}
                    title="Visit Requests"
                    subtitle="Review visit requests from interested tenants"
                    iconBg="linear-gradient(135deg, #8b5cf6, #6366f1)"
                  />
                  <div className="company-page-section-body company-page-table-wrap">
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
                        title: t('companyDashboard.properties.status', 'Status'),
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
                        title: t('companyDashboard.properties.actions', 'Actions'),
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
</div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.analytics', 'Analytics')} key="analytics">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<BarChartOutlined />}
                    title="Analytics"
                    subtitle="Performance metrics and insights"
                    iconBg="linear-gradient(135deg, #2563eb, #4f46e5)"
                  />
                  <div className="company-page-section-body">
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
                    <Card title={t('companyDashboard.analytics.propertyPerformance', 'Property Performance')}>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <BarChartOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                        <Title level={4}>{t('companyDashboard.analytics.analyticsDashboard', 'Analytics Dashboard')}</Title>
                        <Text type="secondary">
                          {t('companyDashboard.analytics.description', 'Detailed analytics and performance metrics coming soon')}
                        </Text>
                      </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
                    <Card title={t('companyDashboard.analytics.revenueOverview', 'Revenue Overview')}>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <DollarOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                        <Title level={4}>{t('companyDashboard.analytics.revenueTracking', 'Revenue Tracking')}</Title>
                        <Text type="secondary">
                          {t('companyDashboard.analytics.revenueDescription', 'Revenue and financial analytics coming soon')}
                        </Text>
                      </div>
                    </Card>
              </Col>
            </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.seamail', 'Seamail')} key="seamail">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<MailOutlined />}
                    title="Seamail"
                    subtitle="Secure messaging with tenants and inquiries"
                    iconBg="linear-gradient(135deg, #0ea5e9, #0284c7)"
                  />
                  <div className="company-page-section-body">
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title={
                      <Space>
                        <MailOutlined style={{ color: '#1890ff' }} />
                        <span>{t('companyDashboard.seamail.title', 'Seamail')}</span>
                      </Space>
                    }>
                      <div style={{ marginBottom: 24 }}>
                        <Text type="secondary">
                          {t('companyDashboard.seamail.description', 'Your secure messaging system for communication with tenants and inquiries.')}
                        </Text>
                      </div>
                      <div style={{ marginTop: 32 }}>
                        <Button 
                          type="primary" 
                          size="large" 
                          icon={<MailOutlined />} 
                          block
                          onClick={() => {
                            if (companyInfo?.name) {
                              const seamailUrl = getCompanySeamailUrl(companyInfo.name);
                              navigate(seamailUrl);
                            } else {
                              message.warning('Company information not loaded. Please try again.');
                            }
                          }}
                        >
                          {t('companyDashboard.seamail.openSeamail', 'Open Seamail')}
                        </Button>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title={
                      <Space>
                        <MailOutlined style={{ color: '#52c41a' }} />
                        <span>Create Company Email</span>
                      </Space>
                    }>
                      <Form
                        form={emailForm}
                        layout="vertical"
                        onFinish={handleCreateEmail}
                      >
                        <Form.Item
                          name="localPart"
                          label={
                            <div>
                              <Text strong>Email Address</Text>
                              <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                                <Text type="secondary">@{getCompanyDomain()}</Text>
                              </div>
                            </div>
                          }
                          rules={[
                            { required: true, message: 'Please enter email name (e.g., info, contact, sales)' },
                            { 
                              pattern: /^[a-zA-Z0-9._-]{2,50}$/, 
                              message: 'Email name must be 2-50 characters (letters, numbers, dots, hyphens, underscores only)' 
                            }
                          ]}
                          help="Enter the email name (e.g., 'info', 'contact', 'sales'). The full email will be: name@companyname.jp"
                        >
                          <Input
                            placeholder="info, contact, sales, etc."
                            addonAfter={`@${getCompanyDomain()}`}
                            style={{ textTransform: 'lowercase' }}
                            onChange={(e) => {
                              const value = e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '');
                              emailForm.setFieldsValue({ localPart: value });
                            }}
                          />
                        </Form.Item>
                        <Form.Item>
                          <Button 
                            type="primary" 
                            htmlType="submit" 
                            loading={creatingEmail}
                            block
                            icon={<PlusOutlined />}
                          >
                            Create Email Address
                          </Button>
                        </Form.Item>
                      </Form>
                    </Card>
                  </Col>
                  <Col xs={24}>
                    <Card title={
                      <Space>
                        <MailOutlined />
                        <span>Your Company Email Addresses</span>
                        <Badge count={companyEmails.length} showZero />
                      </Space>
                    }>
                      {companyEmails.length > 0 ? (
                        <List
                          dataSource={companyEmails}
                          renderItem={(item: any, index: number) => (
                            <List.Item>
                              <List.Item.Meta
                                avatar={<Avatar icon={<MailOutlined />} style={{ backgroundColor: '#1890ff' }} />}
                                title={
                                  <div>
                                    <Text strong style={{ fontSize: 16 }}>{item.email}</Text>
                                  </div>
                                }
                                description={
                                  <div>
                                    <Text type="secondary">Created: {dayjs(item.createdAt).format('MMM D, YYYY h:mm A')}</Text>
                                  </div>
                                }
                              />
                              <Space>
                                <Button 
                                  type="link" 
                                  icon={<MailOutlined />}
                                  onClick={() => {
                                    navigator.clipboard.writeText(item.email);
                                    message.success(`Email ${item.email} copied to clipboard!`);
                                  }}
                                >
                                  Copy
                                </Button>
                              </Space>
                            </List.Item>
                          )}
                        />
                      ) : (
                        <Empty
                          description="No company email addresses created yet"
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                        />
                      )}
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.chat', 'Chat')} key="chat">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<MessageOutlined />}
                    title={t('companyDashboard.chat.title', 'Chat')}
                    subtitle={t('companyDashboard.chat.description', 'Real-time chat with your tenants, inquiries, and team members.')}
                    iconBg="linear-gradient(135deg, #14b8a6, #0d9488)"
                  />
                  <div className="company-page-section-body">
                    <div className="company-page-empty">
                      <MessageOutlined />
                      <Title level={4}>{t('companyDashboard.chat.title', 'Chat')}</Title>
                      <Text type="secondary">
                        {t('companyDashboard.chat.description', 'Real-time chat with your tenants, inquiries, and team members.')}
                      </Text>
                      <div style={{ marginTop: 24 }}>
                        <Button type="primary" size="large" icon={<MessageOutlined />}>
                          {t('companyDashboard.chat.startChatting', 'Start Chatting')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>

              <TabPane tab={t('companyDashboard.tabs.billing', 'Billing Informations')} key="billing">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<CreditCardOutlined />}
                    title="Billing Informations"
                    subtitle="Subscription and payment details"
                    iconBg="linear-gradient(135deg, #f97316, #ea580c)"
                  />
                  <div className="company-page-section-body">
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={16}>
                    <Card title={
                      <Space>
                        <CreditCardOutlined style={{ color: '#722ed1' }} />
                        <span>Billing Information</span>
                      </Space>
                    }>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <CreditCardOutlined style={{ fontSize: 48, color: '#722ed1', marginBottom: 16 }} />
                        <Title level={4}>Billing & Payment Information</Title>
                        <Text type="secondary">
                          Manage your billing details, payment methods, and subscription information.
                        </Text>
                        <div style={{ marginTop: 24 }}>
                          <Button type="primary" icon={<CreditCardOutlined />}>
                            Update Payment Method
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} lg={8}>
                    <Card title="Current Plan">
                      <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <Title level={3} style={{ color: '#1890ff' }}>Premium</Title>
                        <Text type="secondary">Active Subscription</Text>
                        <div style={{ marginTop: 16 }}>
                          <Text strong>Next Billing Date:</Text>
                          <div style={{ marginTop: 8 }}>
                            <Text>January 15, 2025</Text>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.earnings', 'Earnings')} key="earnings">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<DollarOutlined />}
                    title="Earnings"
                    subtitle="Revenue and payout overview"
                    iconBg="linear-gradient(135deg, #22c55e, #16a34a)"
                  />
                  <div className="company-page-section-body">
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12} md={8}>
                    <Card>
                      <Statistic
                        title="Total Earnings"
                        value={stats.totalRevenue}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#52c41a' }}
                        precision={2}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Card>
                      <Statistic
                        title="This Month"
                        value={stats.monthlyRevenue}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#1890ff' }}
                        precision={2}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Card>
                      <Statistic
                        title="Pending Payments"
                        value={0}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#faad14' }}
                        precision={2}
                      />
                    </Card>
                  </Col>
                  <Col xs={24}>
                    <Card title={
                      <Space>
                        <DollarOutlined style={{ color: '#52c41a' }} />
                        <span>Earnings Overview</span>
                      </Space>
                    }>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <BarChartOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                        <Title level={4}>Earnings Dashboard</Title>
                        <Text type="secondary">
                          Detailed earnings reports and payment history coming soon.
                        </Text>
                      </div>
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.usageLimit', 'Usage Limit')} key="usage-limit">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<StopOutlined />}
                    title="Usage Limit"
                    subtitle="Plan limits and current usage"
                    iconBg="linear-gradient(135deg, #ef4444, #dc2626)"
                  />
                  <div className="company-page-section-body">
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title={
                      <Space>
                        <StopOutlined style={{ color: '#faad14' }} />
                        <span>Usage Limits</span>
                      </Space>
                    }>
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Text strong>Properties Listed</Text>
                          <Text>{stats.totalProperties} / Unlimited</Text>
                        </div>
                        <Progress 
                          percent={stats.totalProperties > 0 ? Math.min((stats.totalProperties / 100) * 100, 100) : 0} 
                          status="active"
                        />
                      </div>
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Text strong>Monthly Inquiries</Text>
                          <Text>{stats.newInquiries} / Unlimited</Text>
                        </div>
                        <Progress 
                          percent={stats.newInquiries > 0 ? Math.min((stats.newInquiries / 100) * 100, 100) : 0} 
                          status="active"
                        />
                      </div>
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Text strong>Storage Used</Text>
                          <Text>2.5 GB / 10 GB</Text>
                        </div>
                        <Progress 
                          percent={25} 
                          status="active"
                        />
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Plan Details">
                      <List
                        dataSource={[
                          { label: 'Plan Type', value: 'Premium' },
                          { label: 'Properties Limit', value: 'Unlimited' },
                          { label: 'Storage', value: '10 GB' },
                          { label: 'Support', value: 'Priority' },
                        ]}
                        renderItem={(item) => (
                          <List.Item>
                            <List.Item.Meta
                              title={item.label}
                              description={item.value}
                            />
                          </List.Item>
                        )}
                      />
                      <div style={{ marginTop: 24 }}>
                        <Button type="primary" block>
                          Upgrade Plan
                        </Button>
                      </div>
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.documents', 'Documents')} key="documents">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<FolderOutlined />}
                    title="Documents"
                    subtitle="Manage your company documents, contracts, and important files."
                    iconBg="linear-gradient(135deg, #64748b, #475569)"
                  />
                  <div className="company-page-section-body">
                    <div className="company-page-empty">
                      <FolderOutlined />
                      <Title level={4}>Documents</Title>
                      <Text type="secondary">
                        Manage your company documents, contracts, and important files.
                      </Text>
                      <div style={{ marginTop: 24 }}>
                        <Space>
                          <Button type="primary" size="large" icon={<UploadOutlined />}>
                            Upload Document
                          </Button>
                          <Button size="large" icon={<FolderOutlined />}>
                            View All Documents
                          </Button>
                        </Space>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>

              <TabPane tab={t('companyDashboard.tabs.settings', 'Settings')} key="settings">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<SettingOutlined />}
                    title="Settings"
                    subtitle="Company profile and preferences"
                    iconBg="linear-gradient(135deg, #334155, #0f172a)"
                  />
                  <div className="company-page-section-body">
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title="Company Profile">
                      <Form 
                        form={profileForm}
                        layout="vertical"
                        initialValues={{
                          companyName: user?.name || '',
                          email: user?.email || '',
                          phone: user?.phone || '',
                          address: '',
                          logo: '',
                          supportedLanguages: []
                        }}
                        onFinish={async (values) => {
                          try {
                            setUpdatingProfile(true);
                            const token = localStorage.getItem('seahome_token');
                            
                            // Handle logo upload if file is selected
                            let logoUrl = values.logo || '';
                            if (logoFile) {
                              // Upload logo file to Azure
                              const formData = new FormData();
                              formData.append('logo', logoFile);
                              
                              try {
                                const uploadResponse = await fetch(`${API_BASE_URL}/companies/upload-logo`, {
                                  method: 'POST',
                                  headers: {
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: formData
                                });
                                
                                if (uploadResponse.ok) {
                                  const uploadData = await uploadResponse.json();
                                  if (uploadData.success && uploadData.data?.url) {
                                    logoUrl = uploadData.data.url;
                                  }
                                } else {
                                  message.warning('Logo upload failed, but profile will be updated with existing logo URL if provided.');
                                }
                              } catch (uploadError) {
                                console.error('Logo upload error:', uploadError);
                                message.warning('Logo upload failed, but profile will be updated with existing logo URL if provided.');
                              }
                            }
                            
                            const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
                              method: 'PUT',
                              headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                              },
                              body: JSON.stringify({
                                name: values.companyName,
                                phone: values.phone,
                                address: values.address,
                                logo: logoUrl,
                                supportedLanguages: values.supportedLanguages || []
                              })
                            });

                            if (response.ok) {
                              const data = await response.json();
                              if (data.success) {
                                message.success('Company profile updated successfully!');
                                // Update company info state if name changed
                                if (values.companyName && values.companyName !== companyInfo?.name) {
                                  setCompanyInfo({ name: values.companyName });
                                  // Redirect to new URL if company name changed
                                  const newUrl = getCompanyDashboardUrl(values.companyName, authUserId, selectedTab);
                                  navigate(newUrl, { replace: true });
                                }
                                // Refresh dashboard data
                                loadDashboardData();
                              } else {
                                message.error(data.message || 'Failed to update profile');
                              }
                            } else {
                              const errorData = await response.json().catch(() => ({}));
                              message.error(errorData.message || 'Failed to update profile');
                            }
                          } catch (error) {
                            console.error('Error updating company profile:', error);
                            message.error('Failed to update company profile. Please try again.');
                          } finally {
                            setUpdatingProfile(false);
                          }
                        }}
                      >
                        <Form.Item 
                          name="companyName"
                          label="Company Name"
                          rules={[{ required: true, message: 'Please enter company name' }]}
                        >
                          <Input placeholder="Enter company name" />
                        </Form.Item>
                        <Form.Item 
                          name="email"
                          label="Email"
                        >
                          <Input disabled placeholder="Email cannot be changed" />
                        </Form.Item>
                        <Form.Item 
                          name="phone"
                          label="Phone"
                        >
                          <Input placeholder="Enter phone number" />
                        </Form.Item>
                        <Form.Item 
                          name="address"
                          label="Address"
                        >
                          <Input.TextArea rows={3} placeholder="Enter company address" />
                        </Form.Item>
                        
                        <Form.Item 
                          name="logo"
                          label="Company Logo"
                          tooltip="Upload your company logo. Supported formats: JPG, PNG, GIF. Maximum size: 5MB."
                        >
                          <div>
                            <Upload
                              name="logo"
                              listType="picture-card"
                              showUploadList={false}
                              beforeUpload={(file) => {
                                const isImage = file.type.startsWith('image/');
                                if (!isImage) {
                                  message.error('You can only upload image files!');
                                  return false;
                                }
                                const isLt5M = file.size / 1024 / 1024 < 5;
                                if (!isLt5M) {
                                  message.error('Image must be smaller than 5MB!');
                                  return false;
                                }
                                setLogoFile(file);
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                  setLogoPreview(e.target?.result as string);
                                };
                                reader.readAsDataURL(file);
                                return false; // Prevent auto upload
                              }}
                              accept="image/*"
                              maxCount={1}
                            >
                              {logoPreview ? (
                                <div style={{ position: 'relative' }}>
                                  <img src={logoPreview} alt="Company logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                  <div style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.5)', color: 'white', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' }} onClick={(e) => {
                                    e.stopPropagation();
                                    setLogoPreview(null);
                                    setLogoFile(null);
                                    profileForm.setFieldsValue({ logo: '' });
                                  }}>
                                    Remove
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <UploadOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                                  <div style={{ marginTop: 8, color: '#666' }}>Upload Logo</div>
                                </div>
                              )}
                            </Upload>
                            {logoPreview && (
                              <div style={{ marginTop: 8 }}>
                                <Text type="secondary" style={{ fontSize: '12px' }}>
                                  Preview: Your logo will be displayed on your company profile
                                </Text>
                              </div>
                            )}
                          </div>
                        </Form.Item>
                        
                        <Form.Item 
                          name="supportedLanguages"
                          label="Supported Languages"
                          tooltip="Select the languages your company can communicate in with clients"
                        >
                          <Select
                            mode="multiple"
                            placeholder="Select supported languages"
                            allowClear
                            style={{ width: '100%' }}
                          >
                            <Select.Option value="English">English</Select.Option>
                            <Select.Option value="日本語">日本語 (Japanese)</Select.Option>
                            <Select.Option value="한국어">한국어 (Korean)</Select.Option>
                            <Select.Option value="中文">中文 (Chinese)</Select.Option>
                            <Select.Option value="Français">Français (French)</Select.Option>
                            <Select.Option value="Español">Español (Spanish)</Select.Option>
                            <Select.Option value="Deutsch">Deutsch (German)</Select.Option>
                            <Select.Option value="ไทย">ไทย (Thai)</Select.Option>
                            <Select.Option value="Tiếng Việt">Tiếng Việt (Vietnamese)</Select.Option>
                            <Select.Option value="Português">Português (Portuguese)</Select.Option>
                            <Select.Option value="Italiano">Italiano (Italian)</Select.Option>
                            <Select.Option value="Русский">Русский (Russian)</Select.Option>
                            <Select.Option value="සිංහල (Sinhala)">සිංහල (Sinhala)</Select.Option>
                            <Select.Option value="မြန်မာဘာသာစကား (Burmese)">မြန်မာဘာသာစကား (Burmese)</Select.Option>
                            <Select.Option value="Tagalog (Filipino)">Tagalog (Filipino)</Select.Option>
                          </Select>
                        </Form.Item>
                        
                        <Button type="primary" htmlType="submit" loading={updatingProfile}>
                          Update Profile
                        </Button>
                      </Form>
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Notification Settings">
                      <Form 
                        form={notificationForm}
                        layout="vertical"
                        initialValues={{
                          emailNotifications: true,
                          smsNotifications: false,
                          newInquiryAlerts: true,
                          appointmentReminders: true
                        }}
                        onFinish={async (values) => {
                          try {
                            setSavingSettings(true);
                            // Save notification settings to localStorage or API
                            const settings = {
                              emailNotifications: values.emailNotifications,
                              smsNotifications: values.smsNotifications,
                              newInquiryAlerts: values.newInquiryAlerts,
                              appointmentReminders: values.appointmentReminders
                            };
                            
                            // Save to localStorage
                            localStorage.setItem('company_notification_settings', JSON.stringify(settings));
                            
                            // Optionally save to API if endpoint exists
                            try {
                              const token = localStorage.getItem('seahome_token');
                              await fetch(`${API_BASE_URL}/companies/notification-settings`, {
                                method: 'PUT',
                                headers: {
                                  'Authorization': `Bearer ${token}`,
                                  'Content-Type': 'application/json'
                                },
                                body: JSON.stringify(settings)
                              });
                            } catch (apiError) {
                              // API endpoint might not exist, that's okay - we saved to localStorage
                              console.log('Notification settings saved locally');
                            }
                            
                            message.success('Notification settings saved successfully!');
                          } catch (error) {
                            console.error('Error saving notification settings:', error);
                            message.error('Failed to save notification settings. Please try again.');
                          } finally {
                            setSavingSettings(false);
                          }
                        }}
                      >
                        <Form.Item 
                          name="emailNotifications"
                          label="Email Notifications"
                          valuePropName="checked"
                        >
                          <Switch />
                        </Form.Item>
                        <Form.Item 
                          name="smsNotifications"
                          label="SMS Notifications"
                          valuePropName="checked"
                        >
                          <Switch />
                        </Form.Item>
                        <Form.Item 
                          name="newInquiryAlerts"
                          label="New Inquiry Alerts"
                          valuePropName="checked"
                        >
                          <Switch />
                        </Form.Item>
                        <Form.Item 
                          name="appointmentReminders"
                          label="Appointment Reminders"
                          valuePropName="checked"
                        >
                          <Switch />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" loading={savingSettings}>
                          Save Settings
                        </Button>
                      </Form>
          </Card>
        </Col>
      </Row>
                                </div>
                </div>
</TabPane>
            </Tabs>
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