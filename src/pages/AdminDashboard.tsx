import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeImageUrl } from '../utils/imageUrl';
import { useNavigate, Link } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { getSocketUrl } from '../config/api';
import apartmentService from '../services/apartmentService';
import { furnitureService, Furniture } from '../services/furnitureService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { 
  Layout, 
  Row, 
  Col, 
  Card, 
  Statistic, 
  Typography, 
  Button, 
  Space, 
  Table, 
  Tag, 
  Progress, 
  Avatar, 
  List, 
  Divider,
  Badge,
  Tooltip,
  Alert,
  Tabs,
  Image,
  Modal,
  Descriptions,
  Rate,
  message,
  Popconfirm,
  Popover,
  Empty,
  Spin,
  Input,
  Select,
  Drawer,
  Menu
} from 'antd';
import { 
  HomeOutlined, 
  UserOutlined, 
  MessageOutlined, 
  DollarOutlined,
  PlusOutlined,
  BarChartOutlined,
  SettingOutlined,
  BellOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  UserAddOutlined,
  FileAddOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CustomerServiceOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  StarOutlined,
  ClearOutlined,
  WarningOutlined,
  ShoppingOutlined,
  CheckOutlined,
  CloseOutlined,
  MailOutlined,
  SearchOutlined,
  FilterOutlined,
  MenuOutlined,
  LogoutOutlined,
  DashboardOutlined,
  ReloadOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import userService from '../services/userService';
import notificationService from '../services/notificationService';
import inquiryService from '../services/inquiryService';
import propertyRequestService from '../services/propertyRequestService';
import { apartmentApplicationAdminService } from '../services/apartmentApplicationService';
import communicationService from '../services/communicationService';
import companyService from '../services/companyService';

const { Title, Text } = Typography;
const { Header: AntHeader, Content, Sider } = Layout;
const { Search } = Input;
const { Option } = Select;
const AGENT_TASKS_STORAGE_KEY = 'seahome_agent_tasks';

// Interface definitions moved outside the component
interface DashboardMetric {
  title: string;
  value: number;
  prefix: React.ReactNode;
  suffix?: string;
  color: string;
  trend?: 'up' | 'down';
  trendValue?: number;
}

interface RecentActivity {
  id: string;
  type: 'apartment' | 'user' | 'inquiry' | 'payment';
  action: string;
  user: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
}

interface SystemHealth {
  metric: string;
  value: number;
  status: 'good' | 'warning' | 'critical';
  color: string;
}

interface Property {
  _id: string;
  title: string;
  description: string;
  rent: number;
  deposit: number;
  keyMoney: number;
  maintenanceFee: number;
  size: number;
  layout: string;
  furnished: boolean;
  visaFriendly: boolean;
  petFriendly: boolean;
  noGuarantor: boolean;
  isFeatured: boolean;
  location: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  company: {
    _id: string;
    name: string;
    email: string;
  };
  status: 'active' | 'rejected' | 'applied' | 'sold';
  createdAt: string;
  updatedAt: string;
  // Computed fields for display
  views?: number;
  inquiries?: number;
  rating?: number;
}

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  // Helper function to get translation with fallback
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  };

  const [loading, setLoading] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [propertySearchTerm, setPropertySearchTerm] = useState<string>('');
  const [propertySortOrder, setPropertySortOrder] = useState<string>('newest');
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [selectedPropertyRowKeys, setSelectedPropertyRowKeys] = useState<React.Key[]>([]);
  const [bulkDeletingProperties, setBulkDeletingProperties] = useState(false);
  const [deletingPropertyIds, setDeletingPropertyIds] = useState<Set<string>>(new Set());
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [furnitureLoading, setFurnitureLoading] = useState(false);
  const [selectedFurniture, setSelectedFurniture] = useState<Furniture | null>(null);
  const [furnitureModalVisible, setFurnitureModalVisible] = useState(false);
  const [visitRequests, setVisitRequests] = useState<VisitRequest[]>([]);
  const [visitRequestsLoading, setVisitRequestsLoading] = useState(false);
  const [agentTasks, setAgentTasks] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [companyModalVisible, setCompanyModalVisible] = useState(false);
  const [apartmentApplications, setApartmentApplications] = useState<any[]>([]);
  const [apartmentApplicationsLoading, setApartmentApplicationsLoading] = useState(false);
  
  // Notification state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  
  // Active tab state
  const [activeTab, setActiveTab] = useState<string>('overview');
  
  // Mobile detection
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);
  const [notificationPopoverVisible, setNotificationPopoverVisible] = useState(false);
  const [notificationPage, setNotificationPage] = useState(1);
  const [notificationLimit] = useState(50);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Socket.IO state
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const socketInitialized = useRef(false);

  // Real overview data state
  const [totalApartments, setTotalApartments] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [newInquiriesCount, setNewInquiriesCount] = useState(0);
  const [monthlyRevenueYen, setMonthlyRevenueYen] = useState(0);
  const [activities, setActivities] = useState<RecentActivity[]>([]);

  const dashboardMetrics: DashboardMetric[] = [
    { title: t('adminDashboard.metrics.totalApartments', 'Total Apartments'), value: totalApartments, prefix: <HomeOutlined />, color: '#1890ff' },
    { title: t('adminDashboard.metrics.activeUsers', 'Active Users'), value: activeUsers, prefix: <UserOutlined />, color: '#52c41a' },
    { title: t('adminDashboard.metrics.newInquiries', 'New Inquiries'), value: newInquiriesCount, prefix: <MessageOutlined />, color: '#faad14' },
    { title: t('adminDashboard.metrics.monthlyRevenue', 'Monthly Revenue'), value: monthlyRevenueYen, prefix: <DollarOutlined />, suffix: '¥', color: '#722ed1' }
  ];

  const recentActivities: RecentActivity[] = activities;

  const systemHealth: SystemHealth[] = [];


  // Function to fetch properties (can be called from anywhere)
  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔍 AdminDashboard: Fetching properties from API...');
      const response = await apartmentService.getAllApartmentsForAdmin();
      console.log('📊 AdminDashboard: API Response:', {
        success: response.success,
        dataLength: response.data?.length || 0,
        hasData: !!response.data,
        sample: response.data?.[0] || null
      });
      
      if (response.success && response.data) {
        console.log(`✅ AdminDashboard: Setting ${response.data.length} properties`);
        setProperties(response.data);
      } else {
        console.warn('⚠️ AdminDashboard: Response missing success or data', response);
        setProperties([]);
      }
    } catch (error: any) {
      console.error('❌ AdminDashboard: Error fetching properties:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load properties on component mount
  useEffect(() => {
    fetchProperties();
    loadCompanies();
    loadApartmentApplications();
  }, []);

  // Refresh properties when "All Properties" tab is selected
  useEffect(() => {
    if (activeTab === 'properties') {
      console.log('🔄 Properties tab selected, refreshing properties...');
      fetchProperties();
    }
  }, [activeTab, fetchProperties]);

  // Refresh properties when page becomes visible (user navigates back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && activeTab === 'properties') {
        console.log('🔄 Page became visible, refreshing properties...');
        fetchProperties();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeTab, fetchProperties]);

  // Load companies
  const loadCompanies = async () => {
    try {
      setCompaniesLoading(true);
      const response = await companyService.getAllCompanies();
      if (response.success && response.data) {
        setCompanies(response.data);
      } else {
        setCompanies([]);
      }
    } catch (error) {
      console.error('Error loading companies:', error);
      setCompanies([]);
    } finally {
      setCompaniesLoading(false);
    }
  };

  // Load apartment applications
  const loadApartmentApplications = async () => {
    try {
      setApartmentApplicationsLoading(true);
      const response = await apartmentApplicationAdminService.getAllApplications();
      if (response.success && response.data) {
        setApartmentApplications(response.data);
      } else {
        setApartmentApplications([]);
      }
    } catch (error) {
      console.error('Error loading apartment applications:', error);
      setApartmentApplications([]);
    } finally {
      setApartmentApplicationsLoading(false);
    }
  };

  // Load overview metrics from real endpoints
  useEffect(() => {
    const loadOverview = async () => {
      try {
        // Total apartments
        const props = await apartmentService.getAllApartmentsForAdmin();
        setTotalApartments(props?.data?.length || 0);

        // Active users (approximate: all users count)
        const users = await userService.getAllUsers();
        setActiveUsers(users?.data?.length || 0);

        // New inquiries (analytics endpoint)
        const inquiryStats = await inquiryService.getInquiryAnalytics().catch(() => null);
        const inquiriesCount = inquiryStats?.data?.totalInquiries ?? inquiryStats?.totalInquiries ?? 0;
        setNewInquiriesCount(inquiriesCount);

        // Property request stats could include revenue if backend provides; else set 0
        const prStats = await propertyRequestService.getPropertyRequestStats().catch(() => null);
        const revenue = prStats?.data?.monthlyRevenueYen ?? prStats?.monthlyRevenueYen ?? 0;
        setMonthlyRevenueYen(revenue);

        // Recent activities (compose from latest properties and visit requests)
        const visits = await visitRequestService.getAllVisitRequests().catch(() => ({ data: [] }));
        const latestProps = (props?.data || []).slice(0, 5).map((p: any, idx: number) => ({
          id: `p-${p._id || idx}`,
          type: 'apartment',
          action: t('adminDashboard.activity.apartmentUpdated', 'Apartment updated'),
          user: p.company?.name || t('adminDashboard.company', 'Company'),
          timestamp: new Date(p.updatedAt || p.createdAt || Date.now()).toLocaleString(),
          status: 'completed' as const
        }));
        const latestVisits = (visits?.data || []).slice(0, 5).map((v: any, idx: number) => ({
          id: `v-${v._id || idx}`,
          type: 'inquiry' as const,
          action: t('adminDashboard.activity.visitRequestReceived', 'Visit request received'),
          user: v?.customerName || t('adminDashboard.user', 'User'),
          timestamp: new Date(v?.createdAt || Date.now()).toLocaleString(),
          status: (v?.status as any) || 'pending'
        }));
        setActivities([...latestProps, ...latestVisits].slice(0, 5));
      } catch (e) {
        console.error('Error loading overview metrics:', e);
        setTotalApartments(0);
        setActiveUsers(0);
        setNewInquiriesCount(0);
        setMonthlyRevenueYen(0);
        setActivities([]);
      }
    };
    loadOverview();
  }, []);

  // Load furniture on component mount
  useEffect(() => {
    fetchFurniture();
  }, []);

  // Load visit requests on component mount
  useEffect(() => {
    const fetchVisitRequests = async () => {
      try {
        setVisitRequestsLoading(true);
        const response = await visitRequestService.getAllVisitRequests();
        if (response.success && response.data) {
          setVisitRequests(response.data);
        } else {
          console.error('Failed to fetch visit requests:', response.message);
        }
      } catch (error) {
        console.error('Error fetching visit requests:', error);
      } finally {
        setVisitRequestsLoading(false);
      }
    };

    fetchVisitRequests();
  }, []);

  // Fetch notifications from backend API
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      console.log('📡 Fetching notifications from backend API...');
      const response = await notificationService.getNotifications(
        undefined, // status - undefined means get all (read and unread)
        undefined, // type - undefined means get all types
        notificationPage,
        notificationLimit
      );
      
      console.log('📬 Notifications API response:', response);
      
      if (response?.success && response?.data) {
        // Transform backend notifications to frontend format
        const transformedNotifications = response.data.map((notif: any) => ({
          id: notif._id,
          _id: notif._id,
          type: notif.type,
          title: notif.title,
          message: notif.message,
          timestamp: notif.createdAt,
          status: notif.status,
          unread: notif.status === 'unread',
          priority: notif.priority,
          relatedRequestId: notif.relatedRequestId,
          metadata: notif.metadata,
          link: notif.type === 'property_request' 
            ? '/admin/apartments-inquiries' 
            : notif.type === 'visit_request'
            ? '/admin/apartments-inquiries'
            : notif.type === 'application'
            ? '/admin/applied-apartments'
            : '/admin'
        }));
        
        console.log(`✅ Loaded ${transformedNotifications.length} notifications (${transformedNotifications.filter((n: any) => n.unread).length} unread)`);
        setNotifications(transformedNotifications);
        setTotalNotifications(response.pagination?.total || 0);
        setUnreadCount(transformedNotifications.filter((n: any) => n.unread).length);
      } else {
        console.warn('⚠️ No notifications in response or response format unexpected:', response);
        setNotifications([]);
        setTotalNotifications(0);
        setUnreadCount(0);
      }
    } catch (error: any) {
      console.error('❌ Error fetching notifications:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response,
        status: error.response?.status
      });
      // Set empty notifications on error to prevent UI issues
      setNotifications([]);
      setTotalNotifications(0);
      setUnreadCount(0);
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Fetch notifications on mount and when page changes
  useEffect(() => {
    fetchNotifications();
    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [notificationPage]);

  // Initialize Socket.IO connection for real-time notifications
  useEffect(() => {
    if (socketInitialized.current) return;
    socketInitialized.current = true;

    const token = localStorage.getItem('seahome_token');
    if (!token || !user || user.role !== 'admin') {
      console.log('⚠️ Socket.IO connection skipped - missing token or not admin');
      return;
    }

    const initializeSocket = () => {
      try {
        console.log('🔌 Initializing Socket.IO connection for admin notifications...');
        // Always prefer centralized socket URL detection (avoids hardcoded api.seahomenet.com / localhost in prod)
        const socketServerUrl = getSocketUrl();
        
        const newSocket = io(socketServerUrl, {
          auth: { token },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionAttempts: 5
        });

        newSocket.on('connect', () => {
          console.log('✅ Socket.IO connected for admin notifications with ID:', newSocket.id);
          setSocketConnected(true);
          
          // Join admin room
          newSocket.emit('join', { role: 'admin' });
          console.log('✅ Joined admin room');
        });

        newSocket.on('connect_error', (error) => {
          console.error('❌ Socket.IO connection error:', error);
          setSocketConnected(false);
        });

        // Listen for real-time notifications
        newSocket.on('notification', (data: any) => {
          console.log('🔔 Real-time notification received:', data);
          
          if (data.type === 'property_request_created') {
            // Refresh notifications to get the new one from the backend
            fetchNotifications();
            message.info(t('adminDashboard.newPropertyRequestFrom', 'New property request from {{name}}', { name: data.customerName || t('adminDashboard.user', 'User') }));
          }
        });

        newSocket.on('property_request_created', (data: any) => {
          console.log('🆕 Property request created via socket:', data);
          // Refresh notifications
          fetchNotifications();
        });

        newSocket.on('disconnect', () => {
          console.log('❌ Socket.IO disconnected');
          setSocketConnected(false);
        });

        setSocket(newSocket);
      } catch (error) {
        console.error('❌ Error initializing Socket.IO:', error);
      }
    };

    initializeSocket();

    return () => {
      if (socket) {
        console.log('🧹 Cleaning up Socket.IO connection');
        socket.disconnect();
        setSocket(null);
        setSocketConnected(false);
        socketInitialized.current = false;
      }
    };
  }, [user]);

  // Listen for new furniture and apartments added
  useEffect(() => {
    const handleNewFurniture = (event: MessageEvent) => {
      if (event.data.type === 'NEW_FURNITURE_ADDED') {
        message.success(t('adminDashboard.newFurnitureAdded', 'New furniture added! Refreshing admin dashboard...'));
        // Refresh furniture list
        fetchFurniture();
      }
    };

    const handleNewApartment = (event: MessageEvent) => {
      if (event.data.type === 'NEW_APARTMENT_ADDED') {
        console.log('🆕 AdminDashboard: Received new apartment notification:', event.data.apartmentData);
        message.success(t('adminDashboard.newApartmentAdded', 'New apartment added! Refreshing properties list...'));
        // Refresh properties list
        fetchProperties();
      }
    };

    // Check for new items in localStorage on page focus
    const handleFocus = () => {
      const newFurniture = localStorage.getItem('newFurniture');
      if (newFurniture) {
        localStorage.removeItem('newFurniture');
        message.success(t('adminDashboard.newFurnitureDetected', 'New furniture detected! Refreshing admin dashboard...'));
        // Refresh furniture list
        fetchFurniture();
      }
      
      const pendingApartment = localStorage.getItem('pendingNewApartment');
      if (pendingApartment) {
        localStorage.removeItem('pendingNewApartment');
        message.success(t('adminDashboard.newApartmentDetected', 'New apartment detected! Refreshing properties list...'));
        // Refresh properties list
        fetchProperties();
      }
    };

    window.addEventListener('message', handleNewFurniture);
    window.addEventListener('message', handleNewApartment);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('message', handleNewFurniture);
      window.removeEventListener('message', handleNewApartment);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    const syncAgentTasks = () => {
      setAgentTasks(loadAgentTasksFromStorage());
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === AGENT_TASKS_STORAGE_KEY) {
        syncAgentTasks();
      }
    };

    const handleCustomUpdate = () => syncAgentTasks();

    syncAgentTasks();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('agentTasksUpdated' as any, handleCustomUpdate as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('agentTasksUpdated' as any, handleCustomUpdate as EventListener);
    };
  }, []);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'apartment':
        return <HomeOutlined style={{ color: '#1890ff' }} />;
      case 'user':
        return <UserOutlined style={{ color: '#52c41a' }} />;
      case 'inquiry':
        return <MessageOutlined style={{ color: '#faad14' }} />;
      case 'payment':
        return <DollarOutlined style={{ color: '#722ed1' }} />;
      default:
        return <BellOutlined />;
    }
  };

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'completed':
        return <Tag color="green" icon={<CheckCircleOutlined />}>{t('adminDashboard.completed', 'Completed')}</Tag>;
      case 'pending':
        return <Tag color="orange" icon={<ClockCircleOutlined />}>{t('adminDashboard.pending', 'Pending')}</Tag>;
      case 'failed':
        return <Tag color="red" icon={<ExclamationCircleOutlined />}>{t('adminDashboard.failed', 'Failed')}</Tag>;
      default:
        return <Tag>{t('adminDashboard.unknown', 'Unknown')}</Tag>;
    }
  };

  const getHealthStatus = (status: string) => {
    switch (status) {
      case 'good':
        return <Badge status="success" text={t('adminDashboard.good', 'Good')} />;
      case 'warning':
        return <Badge status="warning" text={t('adminDashboard.warning', 'Warning')} />;
      case 'critical':
        return <Badge status="error" text={t('adminDashboard.critical', 'Critical')} />;
      default:
        return <Badge status="default" text={t('adminDashboard.unknown', 'Unknown')} />;
    }
  };

  const getPropertyStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'applied':
        return 'blue';
      case 'sold':
        return 'purple';
      case 'pending':
        return 'orange';
      case 'inactive':
        return 'red';
      case 'rejected':
        return 'red';
      default:
        return 'default';
    }
  };

  const handleViewProperty = (property: Property) => {
    setSelectedProperty(property);
    setPropertyModalVisible(true);
  };

  const filteredProperties = useMemo(() => {
    // Filter properties based on search term
    let filtered = properties.filter((property) => {
      if (!propertySearchTerm || propertySearchTerm.trim() === '') {
        return true;
      }
      const searchLower = propertySearchTerm.toLowerCase();
      return (
        property.title?.toLowerCase().includes(searchLower) ||
        property.location?.toLowerCase().includes(searchLower) ||
        property.layout?.toLowerCase().includes(searchLower) ||
        property.description?.toLowerCase().includes(searchLower) ||
        property.company?.name?.toLowerCase().includes(searchLower)
      );
    });

    // Sort properties based on selected sort order
    filtered = [...filtered].sort((a, b) => {
      switch (propertySortOrder) {
        case 'newest': {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA; // Newest first (descending)
        }
        case 'oldest': {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateA - dateB; // Oldest first (ascending)
        }
        case 'rent-low':
          return (a.rent || 0) - (b.rent || 0); // Low to high
        case 'rent-high':
          return (b.rent || 0) - (a.rent || 0); // High to low
        default:
          return 0;
      }
    });

    return filtered;
  }, [properties, propertySearchTerm, propertySortOrder]);

  // If properties change (refresh/delete), drop any selected keys that no longer exist.
  useEffect(() => {
    if (!selectedPropertyRowKeys.length) return;
    const existing = new Set(properties.map((p) => p._id));
    setSelectedPropertyRowKeys((prev) => prev.filter((k) => existing.has(String(k))));
  }, [properties, selectedPropertyRowKeys.length]);

  const handleDeleteProperty = async (propertyId: string) => {
    setDeletingPropertyIds((prev) => {
      const next = new Set(prev);
      next.add(propertyId);
      return next;
    });
    try {
      setLoading(true);
      const result = await apartmentService.deleteApartment(propertyId);
      
      if (result?.success !== false) {
        message.success(t('adminDashboard.apartmentDeletedSuccess', 'Apartment deleted successfully'));
        // Reload properties from server to ensure consistency
        await fetchProperties();
        // Remove from selection if it was selected
        setSelectedPropertyRowKeys((prev) => prev.filter((k) => String(k) !== String(propertyId)));
      } else {
        throw new Error(result?.message || 'Delete failed');
      }
    } catch (error: any) {
      console.error('Error deleting apartment:', error);
      const errorMessage = error?.response?.data?.message || error?.message || t('adminDashboard.failedToDeleteApartment', 'Failed to delete apartment');
      message.error(errorMessage);
      // Even if deletion fails, reload to ensure we have the latest data
      await fetchProperties();
    } finally {
      setLoading(false);
      setDeletingPropertyIds((prev) => {
        const next = new Set(prev);
        next.delete(propertyId);
        return next;
      });
    }
  };

  const handleBulkDeleteProperties = async () => {
    const ids = selectedPropertyRowKeys.map((k) => String(k)).filter(Boolean);
    if (!ids.length) return;

    setBulkDeletingProperties(true);
    setDeletingPropertyIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });

    try {
      // Delete all selected properties
      const results = await Promise.allSettled(ids.map((id) => apartmentService.deleteApartment(id)));
      const failedIds: string[] = [];
      let successCount = 0;

      results.forEach((r, idx) => {
        if (r.status === 'fulfilled' && (r.value as any)?.success !== false) {
          successCount += 1;
        } else {
          failedIds.push(ids[idx]);
        }
      });

      const failedCount = failedIds.length;
      if (successCount > 0) {
        message.success(
          t('adminDashboard.bulkDeleteSuccess', 'Deleted {{count}} properties', { count: successCount })
        );
      }
      if (failedCount > 0) {
        message.error(
          t('adminDashboard.bulkDeleteFailed', 'Failed to delete {{count}} properties', { count: failedCount })
        );
      }

      // Keep only failed ones selected (so admin can retry)
      setSelectedPropertyRowKeys(failedIds);
      // Refresh from server once
      await fetchProperties();
    } catch (error: any) {
      console.error('Bulk delete failed:', error);
      message.error(t('adminDashboard.bulkDeleteError', 'Bulk delete failed. Please try again.'));
      await fetchProperties();
    } finally {
      setBulkDeletingProperties(false);
      setDeletingPropertyIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    }
  };

  const handleToggleFeatured = (propertyId: string) => {
    setProperties(properties.map(p => 
      p._id === propertyId ? { ...p, isFeatured: !p.isFeatured } : p
    ));
  };

  const handleUpdateStatus = async (propertyId: string, newStatus: Property['status']) => {
    try {
      setLoading(true);
      // Update via API
      const result = await apartmentService.updateApartment(propertyId, { status: newStatus });
      
      if (result?.success !== false) {
        // Update local state
        setProperties(properties.map(p => 
          p._id === propertyId ? { ...p, status: newStatus } : p
        ));
        message.success(t('adminDashboard.statusUpdated', 'Property status updated successfully'));
      } else {
        throw new Error(result?.message || 'Update failed');
      }
    } catch (error: any) {
      console.error('Error updating property status:', error);
      const errorMessage = error?.response?.data?.message || error?.message || t('adminDashboard.statusUpdateFailed', 'Failed to update property status');
      message.error(errorMessage);
      // Reload properties to get the correct status
      await fetchProperties();
    } finally {
      setLoading(false);
    }
  };

  // Furniture handlers
  const handleViewFurniture = (furnitureItem: Furniture) => {
    setSelectedFurniture(furnitureItem);
    setFurnitureModalVisible(true);
  };

  const handleEditFurniture = (furnitureItem: Furniture) => {
    // Navigate to furniture edit page or open edit modal
    message.info(t('adminDashboard.editFunctionalityComingSoon', 'Edit functionality coming soon'));
    // TODO: Implement edit functionality
  };

  // Function to fetch furniture (can be called from anywhere)
  const fetchFurniture = async () => {
    try {
      setFurnitureLoading(true);
      const response = await furnitureService.getAllFurniture();
      if (response.furniture) {
        setFurniture(response.furniture);
      } else if (response.success && response.data) {
        setFurniture(response.data);
      } else {
        setFurniture([]);
      }
    } catch (error) {
      console.error('Error fetching furniture:', error);
      setFurniture([]);
    } finally {
      setFurnitureLoading(false);
    }
  };

  const handleDeleteFurniture = async (furnitureId: string) => {
    try {
      setFurnitureLoading(true);
      const result = await furnitureService.deleteFurniture(furnitureId);
      
      if (result?.success !== false) {
        message.success(t('adminDashboard.furnitureDeletedSuccess', 'Furniture deleted successfully'));
        // Reload furniture from server
        await fetchFurniture();
      } else {
        throw new Error(result?.message || 'Delete failed');
      }
    } catch (error: any) {
      console.error('Error deleting furniture:', error);
      const errorMessage = error?.response?.data?.message || error?.message || t('adminDashboard.failedToDeleteFurniture', 'Failed to delete furniture');
      message.error(errorMessage);
      // Even if deletion fails, reload to ensure we have the latest data
      await fetchFurniture();
    } finally {
      setFurnitureLoading(false);
    }
  };

  const loadAgentTasksFromStorage = () => {
    try {
      const stored = localStorage.getItem(AGENT_TASKS_STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Failed to load agent tasks from storage:', error);
      return [];
    }
  };

  const getTaskPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'urgent':
        return 'red';
      case 'high':
        return 'orange';
      case 'medium':
        return 'blue';
      case 'low':
        return 'green';
      default:
        return 'default';
    }
  };

  const formatTaskDueDate = (date?: string) => {
    if (!date) return t('adminDashboard.noDueDate', 'No due date');
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? t('adminDashboard.noDueDate', 'No due date') : parsed.toLocaleString();
  };



  const propertyColumns = [
    {
      title: t('adminDashboard.table.property', 'Property'),
      dataIndex: 'title',
      key: 'title',
      width: isMobile ? 200 : undefined,
      render: (text: string, record: Property) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src={record.images?.[0] || '/no-image.svg'} 
            alt={text} 
            style={{ 
              width: isMobile ? 40 : 60, 
              height: isMobile ? 30 : 40, 
              objectFit: 'cover', 
              borderRadius: 4, 
              marginRight: isMobile ? 8 : 12 
            }}
          />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: isMobile ? '12px' : '14px' }}>{text}</div>
            <div style={{ fontSize: isMobile ? '10px' : '12px', color: '#666' }}>
              {record.location || t('adminDashboard.notAvailable', 'N/A')}
            </div>
          </div>
        </div>
      )
    },
    {
      title: t('adminDashboard.table.company', 'Company'),
      dataIndex: 'company',
      key: 'company',
      width: isMobile ? 150 : undefined,
      ...(isMobile ? {} : { responsive: ['md'] as any }),
      render: (company: Property['company'], record: Property) => {
        // If company is null or doesn't have a name, it was created by admin
        const isAdminCreated = !company || !company.name;
        return (
          <div>
            <div style={{ fontWeight: 'bold', fontSize: isMobile ? '12px' : '14px' }}>
              {isAdminCreated ? 'admin' : (company.name || t('adminDashboard.notAvailable', 'N/A'))}
            </div>
            {!isAdminCreated && (
              <div style={{ fontSize: isMobile ? '10px' : '12px', color: '#666' }}>
                {company.email || t('adminDashboard.notAvailable', 'N/A')}
              </div>
            )}
          </div>
        );
      }
    },
    {
      title: t('adminDashboard.table.rent', 'Rent'),
      dataIndex: 'rent',
      key: 'rent',
      width: isMobile ? 100 : undefined,
      render: (rent: number, record: Property) => (
        <span style={{ fontWeight: 'bold', color: '#1890ff', fontSize: isMobile ? '12px' : '14px' }}>
          ¥{rent ? rent.toLocaleString() : t('adminDashboard.notAvailable', 'N/A')}
        </span>
      )
    },
    {
      title: t('adminDashboard.table.layout', 'Layout'),
      dataIndex: 'layout',
      key: 'layout',
      width: isMobile ? 80 : undefined,
      ...(isMobile ? {} : { responsive: ['sm'] as any }),
      render: (layout: string) => <span style={{ fontSize: isMobile ? '12px' : '14px' }}>{layout || t('adminDashboard.notAvailable', 'N/A')}</span>
    },
    {
      title: t('adminDashboard.table.size', 'Size'),
      dataIndex: 'area',
      key: 'area',
      width: isMobile ? 80 : undefined,
      ...(isMobile ? {} : { responsive: ['sm'] as any }),
      render: (area: number) => <span style={{ fontSize: isMobile ? '12px' : '14px' }}>{area ? `${area} ${t('adminDashboard.sqm', 'sqm')}` : t('adminDashboard.notAvailable', 'N/A')}</span>
    },
    {
      title: t('adminDashboard.status', 'Status'),
      dataIndex: 'status',
      key: 'status',
      width: isMobile ? 100 : undefined,
      render: (status: string, record: Property) => (
        <Select
          value={status || 'active'}
          onChange={(value) => handleUpdateStatus(record._id, value as Property['status'])}
          style={{ width: isMobile ? 100 : 130 }}
          size={isMobile ? 'small' : 'small'}
        >
          <Option value="active">{t('adminDashboard.active', 'Active')}</Option>
          <Option value="applied">{t('adminDashboard.applied', 'Applied')}</Option>
          <Option value="sold">{t('adminDashboard.sold', 'Sold')}</Option>
          <Option value="rejected">{t('adminDashboard.rejected', 'Rejected')}</Option>
        </Select>
      )
    },
    {
      title: t('adminDashboard.table.featured', 'Featured'),
      dataIndex: 'isFeatured',
      key: 'isFeatured',
      width: isMobile ? 80 : undefined,
      ...(isMobile ? {} : { responsive: ['md'] as any }),
      render: (isFeatured: boolean) => (
        <Tag color={isFeatured ? 'green' : 'default'} style={{ fontSize: isMobile ? '11px' : '12px' }}>
          {isFeatured ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
        </Tag>
      )
    },
    {
      title: t('adminDashboard.table.listedDate', 'Property Listed Date'),
      dataIndex: 'createdAt',
      key: 'listedDate',
      width: isMobile ? 120 : undefined,
      ...(isMobile ? {} : { responsive: ['lg'] as any }),
      render: (createdAt: string) => {
        if (!createdAt) return <span style={{ fontSize: isMobile ? '12px' : '14px' }}>{t('adminDashboard.notAvailable', 'N/A')}</span>;
        const date = new Date(createdAt);
        return (
          <div style={{ fontSize: isMobile ? '11px' : '13px' }}>
            <div style={{ fontWeight: 500 }}>
              {date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
            <div style={{ fontSize: isMobile ? '10px' : '11px', color: '#666' }}>
              {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );
      },
      sorter: (a: Property, b: Property) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateA - dateB;
      }
    },
    {
      title: t('adminDashboard.table.actions', 'Actions'),
      key: 'actions',
      width: isMobile ? 120 : undefined,
      ...(isMobile ? { fixed: 'right' as const } : {}),
      render: (_: any, record: Property) => (
        <Space size={isMobile ? 'small' : 'middle'} wrap={isMobile}>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size={isMobile ? 'small' : 'small'}
            onClick={() => handleViewProperty(record)}
            style={{ padding: isMobile ? '0 4px' : undefined, fontSize: isMobile ? '11px' : undefined }}
          >
            {!isMobile && t('adminDashboard.actions.view', 'View')}
          </Button>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            size={isMobile ? 'small' : 'small'}
            style={{ padding: isMobile ? '0 4px' : undefined, fontSize: isMobile ? '11px' : undefined }}
          >
            {!isMobile && t('adminDashboard.actions.edit', 'Edit')}
          </Button>
          <Popconfirm 
            title={t('adminDashboard.deleteConfirm', 'Delete this apartment?')}
            description={t('adminDashboard.deleteDescription', 'This action cannot be undone.')}
            okText={t('adminDashboard.delete', 'Delete')}
            okType="danger"
            cancelText={t('adminDashboard.cancel', 'Cancel')}
            onConfirm={() => handleDeleteProperty(record._id)}
          >
            <Button 
              type="link" 
              icon={<DeleteOutlined />} 
              size={isMobile ? 'small' : 'small'} 
              danger
              loading={deletingPropertyIds.has(record._id) || bulkDeletingProperties}
              disabled={bulkDeletingProperties}
              style={{ padding: isMobile ? '0 4px' : undefined, fontSize: isMobile ? '11px' : undefined }}
            >
              {!isMobile && t('adminDashboard.actions.delete', 'Delete')}
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const furnitureColumns = [
    {
      title: t('adminDashboard.table.product', 'Product'),
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Furniture) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src={normalizeImageUrl(record.thumbnail) || '/no-image.svg'} 
            alt={text} 
            style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 12 }}
            onError={(e) => {
              const img = e.currentTarget;
              img.onerror = null;
              img.src = '/no-image.svg';
            }}
          />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {record.sku}
            </div>
          </div>
        </div>
      )
    },
    {
      title: t('adminDashboard.table.vendor', 'Vendor'),
      dataIndex: 'vendor',
      key: 'vendor',
      render: (vendor: Furniture['vendor']) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{vendor?.companyName || t('adminDashboard.notAvailable', 'N/A')}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{vendor?.email || t('adminDashboard.notAvailable', 'N/A')}</div>
        </div>
      )
    },
    {
      title: t('adminDashboard.table.category', 'Category'),
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="blue">{category.charAt(0).toUpperCase() + category.slice(1)}</Tag>
      )
    },
    {
      title: t('adminDashboard.table.price', 'Price'),
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <span style={{ fontWeight: 'bold', color: '#1890ff' }}>
          ¥{price.toLocaleString()}
        </span>
      )
    },
    {
      title: t('adminDashboard.table.stock', 'Stock'),
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number) => (
        <Badge 
          status={stock > 0 ? 'success' : 'error'} 
          text={stock.toString()} 
        />
      )
    },
    {
      title: t('adminDashboard.status', 'Status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: { [key: string]: string } = {
          active: 'green',
          inactive: 'orange',
          out_of_stock: 'red',
          discontinued: 'gray'
        };
        return <Tag color={colors[status]}>{status.replace('_', ' ').toUpperCase()}</Tag>;
      }
    },
    {
      title: t('adminDashboard.table.rating', 'Rating'),
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number, record: Furniture) => (
        <Space>
          <StarOutlined style={{ color: '#faad14' }} />
          <span>{rating.toFixed(1)}</span>
          <Text type="secondary">({record.reviewCount})</Text>
        </Space>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Furniture) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => handleViewFurniture(record)}
          >
            {t('adminDashboard.actions.view', 'View')}
          </Button>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => handleEditFurniture(record)}
          >
            {t('adminDashboard.actions.edit', 'Edit')}
          </Button>
          <Popconfirm
            title={t('adminDashboard.deleteFurnitureConfirm', 'Delete this furniture?')}
            description={t('adminDashboard.deleteDescription', 'This action cannot be undone.')}
            okText={t('adminDashboard.delete', 'Delete')}
            okType="danger"
            cancelText={t('adminDashboard.cancel', 'Cancel')}
            onConfirm={() => handleDeleteFurniture(record._id)}
          >
            <Button 
              type="link" 
              icon={<DeleteOutlined />} 
              size="small" 
              danger
            >
              {t('adminDashboard.actions.delete', 'Delete')}
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const quickActions = [
    {
      title: t('adminDashboard.quickActions.userManagement', 'User Management'),
      icon: <UserAddOutlined />,
      color: '#1890ff',
      description: t('adminDashboard.quickActions.userManagementDesc', 'Manage all users and permissions'),
      action: () => navigate('/admin/users')
    },
    {
      title: t('adminDashboard.quickActions.propertyManagement', 'Property Management'),
      icon: <HomeOutlined />,
      color: '#1890ff',
      description: t('adminDashboard.quickActions.propertyManagementDesc', 'Manage all properties in the website'),
      action: () => navigate('/admin/property-management')
    },
    {
      title: t('adminDashboard.quickActions.apartmentInquiries', 'Apartment Inquiries'),
      icon: <FileAddOutlined />,
      color: '#faad14',
      description: t('adminDashboard.quickActions.apartmentInquiriesDesc', 'Manage apartment listings and inquiries'),
      action: () => navigate('/admin/apartments-inquiries')
    },
    {
      title: t('adminDashboard.quickActions.appliedApartments', 'Applied Apartments'),
      icon: <FileAddOutlined />,
      color: '#52c41a',
      description: t('adminDashboard.quickActions.appliedApartmentsDesc', 'View and manage apartment applications'),
      action: () => navigate('/admin/applied-apartments')
    },
    {
      title: t('adminDashboard.quickActions.housingRequests', 'Housing Requests'),
      icon: <HomeOutlined />,
      color: '#1890ff',
      description: t('adminDashboard.quickActions.housingRequestsDesc', 'View and manage housing requests from homepage'),
      action: () => navigate('/admin/homepage-property-requests')
    },
    {
      title: t('adminDashboard.quickActions.furnitureManagement', 'Furniture Management'),
      icon: <ShoppingOutlined />,
      color: '#fa8c16',
      description: t('adminDashboard.quickActions.furnitureManagementDesc', 'Manage all furniture listings and inventory'),
      action: () => navigate('/admin/furniture')
    },
    {
      title: t('adminDashboard.quickActions.chatSpot', 'ChatSpot'),
      icon: <MessageOutlined />,
      color: '#722ed1',
      description: t('adminDashboard.quickActions.chatSpotDesc', 'Monitor and manage chat communications'),
      action: () => navigate('/ChatSpot')
    },
    {
      title: t('adminDashboard.quickActions.marketing', 'Marketing'),
      icon: <StarOutlined />,
      color: '#eb2f96',
      description: t('adminDashboard.quickActions.marketingDesc', 'Manage marketing campaigns and promotions'),
      action: () => navigate('/marketing')
    },
    {
      title: t('adminDashboard.quickActions.newsBlog', 'News & Blog'),
      icon: <EditOutlined />,
      color: '#13c2c2',
      description: t('adminDashboard.quickActions.newsBlogDesc', 'Manage news articles and blog posts'),
      action: () => navigate('/admin/news-blog')
    },
    {
      title: t('adminDashboard.quickActions.analyticsFinancial', 'Analytics & Financial'),
      icon: <BarChartOutlined />,
      color: '#52c41a',
      description: t('adminDashboard.quickActions.analyticsFinancialDesc', 'View detailed analytics and financial reports'),
      action: () => navigate('/admin/analytics-financial')
    }
  ];

  return (
    <Layout className="admin-dashboard" style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Use the same Header component as home page */}
      <Header />
      
      {/* Admin Dashboard Header Bar */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)', 
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.2)',
        padding: isMobile ? '8px 12px' : '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '0',
        position: 'sticky',
        top: isMobile ? '56px' : '64px',
        zIndex: 999,
        flexWrap: isMobile ? 'wrap' : 'nowrap',
        gap: isMobile ? '8px' : '0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isMobile && (
            <Button 
              type="text" 
              icon={<MenuOutlined />} 
              onClick={() => setSidebarVisible(true)}
              size="small"
            />
          )}
          <Text strong style={{ fontSize: isMobile ? '16px' : '18px', color: '#667eea' }}>
            {t('adminDashboard.title', 'Admin Dashboard')}
          </Text>
        </div>
        <Space size={isMobile ? 'small' : 'large'} wrap={isMobile}>
          {!isMobile && (
            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                localStorage.setItem('fromAdminDashboard', 'true');
                navigate('/list-property');
              }}
              style={{ 
                borderRadius: 8,
                background: 'linear-gradient(135deg, #52c41a, #73d13d)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(82, 196, 26, 0.3)',
                height: 40,
                fontWeight: 600
              }}
            >
              {t('adminDashboard.listNewApartment', 'List New Apartment')}
            </Button>
          )}
          {isMobile && (
            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                localStorage.setItem('fromAdminDashboard', 'true');
                navigate('/list-property');
              }}
              size="small"
              style={{ 
                borderRadius: 8,
                background: 'linear-gradient(135deg, #52c41a, #73d13d)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(82, 196, 26, 0.3)',
                fontWeight: 600
              }}
            >
              {isMobile ? t('adminDashboard.list', 'List') : t('adminDashboard.listNewApartment', 'List New Apartment')}
            </Button>
          )}
          <Button 
            type="text" 
            icon={<MailOutlined />} 
            size={isMobile ? "middle" : "large"}
            onClick={() => navigate('/admin/seamail')}
            style={{
              borderRadius: 8,
              width: isMobile ? 40 : 48,
              height: isMobile ? 40 : 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title={t('adminDashboard.seamail', 'Seamail')}
          />
          <Button 
            type="text" 
            icon={<SettingOutlined />} 
            size={isMobile ? "middle" : "large"}
            onClick={() => navigate('/admin/settings')}
            style={{
              borderRadius: 8,
              width: isMobile ? 40 : 48,
              height: isMobile ? 40 : 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          />
          {!isMobile && (
            <Avatar 
              size="large" 
              src={user?.avatar}
              style={{ 
                background: 'linear-gradient(135deg, #1890ff, #722ed1)',
                border: '2px solid rgba(255,255,255,0.3)'
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </Avatar>
          )}
        </Space>
      </div>

      <Layout style={{ padding: isMobile ? '8px' : '24px', background: 'transparent', marginTop: isMobile ? '0' : '0' }}>
        {!isMobile && (
          <Sider width={300} style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: 16, 
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          marginRight: 24
        }}>
          <div style={{ padding: '32px 24px' }}>
            <Title level={4} style={{ 
              marginBottom: 32, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #1890ff, #722ed1)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent'
            }}>
              {t('adminDashboard.quickActions.title', 'Quick Actions')}
            </Title>
            <div style={{ display: 'grid', gap: 16 }}>
              {quickActions.map((action, index) => (
                <Card
                  key={index}
                  hoverable
                  style={{ 
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                    backdropFilter: 'blur(10px)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  styles={{
          body: {
            padding: '20px'
          }
        }}
                  onClick={action.action}
                >
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ 
                      width: 40, 
                      height: 40, 
                      borderRadius: 10, 
                      background: action.color, 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      marginRight: 12
                                         }}>
                       <div style={{ color: '#fff', fontSize: 18 }}>
                         {action.icon}
                       </div>
                     </div>
                    <Title level={5} style={{ margin: 0, color: '#1f1f1f' }}>
                      {action.title}
                    </Title>
                  </div>
                  <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.4 }}>
                    {action.description}
                  </Text>
                </Card>
              ))}
            </div>
          </div>
        </Sider>
        )}

        {/* Mobile Sidebar Drawer */}
        {isMobile && (
          <Drawer
            title={t('adminDashboard.menu', 'Menu')}
            placement="left"
            onClose={() => setSidebarVisible(false)}
            open={sidebarVisible}
            width={280}
            styles={{ 
              body: { 
                padding: '0',
                overflow: 'hidden',
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              },
              wrapper: {
                height: '100vh'
              }
            }}
          >
            <div style={{ 
              overflowY: 'auto', 
              overflowX: 'hidden',
              height: '100%',
              padding: '16px',
              WebkitOverflowScrolling: 'touch',
              flex: 1
            }}>
              <div style={{ display: 'grid', gap: 12 }}>
                {quickActions.map((action, index) => (
                  <Card
                    key={index}
                    hoverable
                    style={{ 
                      borderRadius: 12,
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                      backdropFilter: 'blur(10px)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    styles={{
                      body: {
                        padding: '16px'
                      }
                    }}
                    onClick={() => {
                      action.action();
                      setSidebarVisible(false);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ 
                        width: 32, 
                        height: 32, 
                        borderRadius: 8, 
                        background: action.color, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        marginRight: 12
                      }}>
                        <div style={{ color: '#fff', fontSize: 16 }}>
                          {action.icon}
                        </div>
                      </div>
                      <Title level={5} style={{ margin: 0, color: '#1f1f1f', fontSize: '14px' }}>
                        {action.title}
                      </Title>
                    </div>
                    <Text type="secondary" style={{ fontSize: 11, lineHeight: 1.4 }}>
                      {action.description}
                    </Text>
                  </Card>
                ))}
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Button
                  type="default"
                  danger
                  icon={<LogoutOutlined />}
                  size="large"
                  block
                  style={{ 
                    height: 48,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    fontSize: 16,
                    fontWeight: 500
                  }}
                  onClick={() => {
                    logout();
                    navigate('/');
                    setSidebarVisible(false);
                  }}
                >
                  {t('adminDashboard.logout', 'Logout')}
                </Button>
              </div>
            </div>
          </Drawer>
        )}

        <Content style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: isMobile ? 8 : 16, 
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          padding: 0,
          overflow: 'hidden',
          marginLeft: isMobile ? 0 : 24
        }}>
          <Tabs
            activeKey={activeTab}
            onChange={(key) => {
              console.log('🔄 Tab changed to:', key);
              setActiveTab(key);
            }}
            style={{ padding: isMobile ? '12px' : '24px' }}
            tabBarStyle={{ 
              marginBottom: isMobile ? 12 : 24,
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 12,
              padding: isMobile ? '4px' : '8px',
              backdropFilter: 'blur(10px)'
            }}
            items={[
              {
                key: 'overview',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <BarChartOutlined />
                    {t('adminDashboard.tabs.overview', 'Overview')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>

                    {/* Dashboard Metrics */}
                    <Row gutter={isMobile ? [8, 8] : [24, 24]} style={{ marginBottom: isMobile ? 16 : 32 }}>
                      {dashboardMetrics.map((metric, index) => (
                        <Col xs={12} sm={12} lg={6} key={index}>
                          <Card 
                            style={{ 
                              borderRadius: 16, 
                              boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                              background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                              backdropFilter: 'blur(10px)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              overflow: 'hidden',
                              position: 'relative'
                            }}
                            styles={{
          body: {
            padding: '24px'
          }
        }}
                          >
                            <div style={{ 
                              position: 'absolute', 
                              top: 0, 
                              left: 0, 
                              right: 0, 
                              height: 4, 
                              background: `linear-gradient(90deg, ${metric.color}, ${metric.color}88)` 
                            }} />
                            <Statistic
                              title={
                                <span style={{ 
                                  fontSize: 14, 
                                  color: '#666',
                                  fontWeight: 500
                                }}>
                                  {metric.title}
                                </span>
                              }
                              value={metric.value}
                              prefix={
                                <div style={{ 
                                  width: isMobile ? 36 : 48, 
                                  height: isMobile ? 36 : 48, 
                                  borderRadius: 12, 
                                  background: `${metric.color}15`, 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  justifyContent: 'center',
                                  marginRight: isMobile ? 8 : 12
                                                                 }}>
                                   <div style={{ color: metric.color, fontSize: isMobile ? 16 : 20 }}>
                                     {metric.prefix}
                                   </div>
                                 </div>
                              }
                              suffix={metric.suffix}
                              valueStyle={{ 
                                color: metric.color, 
                                fontSize: isMobile ? 20 : 28, 
                                fontWeight: 'bold',
                                marginTop: 8
                              }}
                            />
                            {metric.trend && (
                              <div style={{ 
                                marginTop: 16, 
                                padding: '12px 16px',
                                background: metric.trend === 'up' ? 'rgba(82, 196, 26, 0.1)' : 'rgba(255, 77, 79, 0.1)',
                                borderRadius: 8,
                                border: `1px solid ${metric.trend === 'up' ? 'rgba(82, 196, 26, 0.3)' : 'rgba(255, 77, 79, 0.3)'}`
                              }}>
                                <Space>
                                  {metric.trend === 'up' ? (
                                    <ArrowUpOutlined style={{ color: '#52c41a' }} />
                                  ) : (
                                    <ArrowDownOutlined style={{ color: '#ff4d4f' }} />
                                  )}
                                  <Text style={{ 
                                    color: metric.trend === 'up' ? '#52c41a' : '#ff4d4f',
                                    fontSize: 13,
                                    fontWeight: 500
                                  }}>
                                    {metric.trendValue}% from last month
                                  </Text>
                                </Space>
                              </div>
                            )}
                          </Card>
                        </Col>
                      ))}
                    </Row>

                    <Card
                      title={t('adminDashboard.agentTasks', 'Agent Tasks')}
                      extra={
                        <Button size="small" onClick={() => setAgentTasks(loadAgentTasksFromStorage())}>
                          {t('adminDashboard.refresh', 'Refresh')}
                        </Button>
                      }
                      style={{ marginBottom: 32 }}
                    >
                      {agentTasks.length ? (
                        <List
                          itemLayout="horizontal"
                          dataSource={agentTasks}
                          renderItem={(task: any) => (
                            <List.Item key={task._id || `${task.title}-${task.clientId}`}>
                              <List.Item.Meta
                                title={
                                  <Space direction="vertical" size={0}>
                                    <Text strong>{task.title}</Text>
                                    <Text type="secondary">{task.clientName || t('adminDashboard.client', 'Client')}</Text>
                                  </Space>
                                }
                                description={
                                  <Text type="secondary">
                                    {t('adminDashboard.due', 'Due')} {formatTaskDueDate(task.dueDate)}
                                  </Text>
                                }
                              />
                              <Space>
                                <Tag color={getTaskPriorityColor(task.priority)}>
                                  {(task.priority || 'medium').replace('-', ' ').charAt(0).toUpperCase() + (task.priority || 'medium').slice(1)}
                                </Tag>
                                <Tag>
                                  {(task.status || 'pending').replace('-', ' ').charAt(0).toUpperCase() + (task.status || 'pending').slice(1)}
                                </Tag>
                              </Space>
                            </List.Item>
                          )}
                        />
                      ) : (
                        <Text type="secondary">{t('adminDashboard.noTasks', 'No tasks submitted by agents yet.')}</Text>
                      )}
                    </Card>

                    <Row gutter={isMobile ? [8, 8] : [24, 24]}>
                      {/* Recent Activity */}
                      <Col xs={24} lg={16}>
                        <Card 
                          title={
                            <Space>
                              <BellOutlined style={{ color: '#1890ff' }} />
                              <span style={{ fontWeight: 600, fontSize: isMobile ? 14 : 16 }}>{t('adminDashboard.recentActivity', 'Recent Activity')}</span>
                            </Space>
                          }
                          style={{ 
                            borderRadius: 16, 
                            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.2)'
                          }}
                          extra={
                            <Button type="link" style={{ color: '#1890ff', fontWeight: 500 }}>
                              {t('adminDashboard.viewAll', 'View All')}
                            </Button>
                          }
                        >
                          <List
                            dataSource={recentActivities}
                            renderItem={(item) => (
                              <List.Item>
                                <List.Item.Meta
                                  avatar={
                                    <Avatar icon={getActivityIcon(item.type)} />
                                  }
                                  title={
                                    <Space>
                                      <Text strong>{item.action}</Text>
                                      {getStatusTag(item.status)}
                                    </Space>
                                  }
                                  description={
                                    <Space direction="vertical" size={0}>
                                      <Text type="secondary">{t('adminDashboard.by', 'by')} {item.user}</Text>
                                      <Text type="secondary" style={{ fontSize: 12 }}>
                                        {item.timestamp}
                                      </Text>
                                    </Space>
                                  }
                                />
                              </List.Item>
                            )}
                          />
                        </Card>
                      </Col>

                    </Row>
                  </div>
                )
              },
              {
                key: 'properties',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <HomeOutlined />
                    {t('adminDashboard.tabs.allProperties', 'All Properties')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>
                    <Card 
                      title={
                        <Space>
                          <HomeOutlined style={{ color: '#1890ff' }} />
                          <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {t('adminDashboard.allProperties', 'All Properties')} ({properties.length})
                          </span>
                        </Space>
                      }
                      extra={
                        <Button 
                          icon={<ReloadOutlined />}
                          onClick={() => {
                            console.log('🔄 Manual refresh triggered');
                            fetchProperties();
                          }}
                          loading={loading}
                          type="text"
                          title={t('adminDashboard.refresh', 'Refresh')}
                        >
                          {!isMobile && t('adminDashboard.refresh', 'Refresh')}
                        </Button>
                      }
                      style={{ 
                        borderRadius: 16, 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      {/* Search and Filter Bar */}
                      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                        <Col xs={24} sm={24} md={12} lg={12}>
                          <Search
                            placeholder={t('adminDashboard.searchProperties', 'Search apartments by title, location, layout...')}
                            allowClear
                            enterButton={<SearchOutlined />}
                            size={isMobile ? 'middle' : 'large'}
                            value={propertySearchTerm}
                            onChange={(e) => setPropertySearchTerm(e.target.value)}
                            onSearch={(value) => setPropertySearchTerm(value)}
                            style={{ width: '100%' }}
                          />
                        </Col>
                        <Col xs={24} sm={24} md={12} lg={12}>
                          <Select
                            placeholder={t('adminDashboard.sortProperties', 'Sort Properties')}
                            size={isMobile ? 'middle' : 'large'}
                            value={propertySortOrder}
                            onChange={(value) => setPropertySortOrder(value)}
                            style={{ width: '100%' }}
                            suffixIcon={<FilterOutlined />}
                          >
                            <Option value="newest">{t('adminDashboard.sort.newest', 'Newest First')}</Option>
                            <Option value="oldest">{t('adminDashboard.sort.oldest', 'Oldest First')}</Option>
                            <Option value="rent-low">{t('adminDashboard.sort.rentLowToHigh', 'Rent: Low to High')}</Option>
                            <Option value="rent-high">{t('adminDashboard.sort.rentHighToLow', 'Rent: High to Low')}</Option>
                          </Select>
                        </Col>
                      </Row>

                      {/* Bulk actions */}
                      <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 16 }}>
                        <Col xs={24} md={12}>
                          <Text>
                            {selectedPropertyRowKeys.length > 0
                              ? t('adminDashboard.selectedCount', '{{count}} selected', { count: selectedPropertyRowKeys.length })
                              : t('adminDashboard.selectToDelete', 'Select properties to delete')}
                          </Text>
                        </Col>
                        <Col xs={24} md={12} style={{ display: 'flex', justifyContent: isMobile ? 'flex-start' : 'flex-end', gap: 8 }}>
                          <Button
                            onClick={() => setSelectedPropertyRowKeys(filteredProperties.map((p) => p._id))}
                            disabled={bulkDeletingProperties || deletingPropertyIds.size > 0 || filteredProperties.length === 0}
                          >
                            {t('adminDashboard.selectAll', 'Select All')}
                          </Button>
                          <Button
                            onClick={() => setSelectedPropertyRowKeys([])}
                            disabled={bulkDeletingProperties || deletingPropertyIds.size > 0 || selectedPropertyRowKeys.length === 0}
                          >
                            {t('adminDashboard.clearSelection', 'Clear Selection')}
                          </Button>
                          <Popconfirm
                            title={t('adminDashboard.bulkDeleteConfirm', 'Delete selected properties?')}
                            description={t('adminDashboard.bulkDeleteDescription', 'This will delete all selected properties. This action cannot be undone.')}
                            okText={t('adminDashboard.delete', 'Delete')}
                            okType="danger"
                            cancelText={t('adminDashboard.cancel', 'Cancel')}
                            onConfirm={handleBulkDeleteProperties}
                            disabled={selectedPropertyRowKeys.length === 0}
                          >
                            <Button
                              danger
                              type="primary"
                              icon={<DeleteOutlined />}
                              loading={bulkDeletingProperties}
                              disabled={selectedPropertyRowKeys.length === 0 || deletingPropertyIds.size > 0}
                            >
                              {t('adminDashboard.deleteSelected', 'Delete Selected')}
                            </Button>
                          </Popconfirm>
                        </Col>
                      </Row>

                      <Table
                        dataSource={filteredProperties}
                        columns={propertyColumns}
                        rowKey="_id"
                        rowSelection={{
                          selectedRowKeys: selectedPropertyRowKeys,
                          onChange: (keys) => setSelectedPropertyRowKeys(keys),
                          getCheckboxProps: (record: any) => ({
                            disabled: bulkDeletingProperties || deletingPropertyIds.has(String(record?._id || '')),
                          }),
                        }}
                        pagination={{
                          pageSize: isMobile ? 5 : 10,
                          showSizeChanger: !isMobile,
                          showQuickJumper: !isMobile,
                          showTotal: (total, range) => t('adminDashboard.propertiesTotal', '{{range0}}-{{range1}} of {{total}} properties', { range0: range[0], range1: range[1], total }),
                          simple: isMobile,
                          pageSizeOptions: isMobile ? undefined : ['5', '10', '20', '50']
                        }}
                        size={isMobile ? 'small' : 'middle'}
                        loading={loading}
                        scroll={{ x: 'max-content' }}
                      />
                    </Card>
                  </div>
                )
              },
              {
                key: 'applied-properties',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <FileAddOutlined />
                    {t('adminDashboard.tabs.appliedProperties', 'Applied Properties')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>
                    <Card 
                      title={
                        <Space>
                          <FileAddOutlined style={{ color: '#52c41a' }} />
                          <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {t('adminDashboard.appliedProperties', 'Apartment Applications')} ({apartmentApplications.length})
                          </span>
                        </Space>
                      }
                      style={{ 
                        borderRadius: 16, 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      <Table
                        dataSource={apartmentApplications}
                        columns={[
                          {
                            title: t('adminDashboard.table.applicant', 'Applicant'),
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
                            title: t('adminDashboard.table.property', 'Property'),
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
                            title: t('adminDashboard.table.company', 'Company'),
                            key: 'company',
                            render: (record: any) => {
                              const company = record.apartment?.company;
                              const isAdminCreated = !company || !company.name;
                              return (
                                <div>
                                  <div style={{ fontWeight: 'bold', fontSize: isMobile ? '12px' : '14px' }}>
                                    {isAdminCreated ? 'admin' : (company.name || 'N/A')}
                                  </div>
                                  {!isAdminCreated && company?.email && (
                                    <div style={{ fontSize: isMobile ? '10px' : '12px', color: '#666' }}>
                                      {company.email}
                                    </div>
                                  )}
                                </div>
                              );
                            }
                          },
                          {
                            title: t('adminDashboard.status', 'Status'),
                            dataIndex: 'status',
                            key: 'status',
                            render: (status: string) => {
                              const statusConfig: Record<string, { color: string; label: string }> = {
                                pending: { color: 'orange', label: 'Pending' },
                                under_review: { color: 'blue', label: 'Under Review' },
                                approved: { color: 'green', label: 'Approved' },
                                rejected: { color: 'red', label: 'Rejected' },
                                withdrawn: { color: 'gray', label: 'Withdrawn' }
                              };
                              const config = statusConfig[status] || { color: 'default', label: status };
                              return <Tag color={config.color}>{config.label}</Tag>;
                            },
                          },
                          {
                            title: t('adminDashboard.table.listedDate', 'Applied Date'),
                            dataIndex: 'createdAt',
                            key: 'createdAt',
                            render: (createdAt: string) => {
                              if (!createdAt) return '-';
                              const date = new Date(createdAt);
                              return (
                                <div style={{ fontSize: isMobile ? '11px' : '13px' }}>
                                  <div style={{ fontWeight: 500 }}>
                                    {date.toLocaleDateString('en-US', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    })}
                                  </div>
                                  <div style={{ fontSize: isMobile ? '10px' : '11px', color: '#666' }}>
                                    {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                                </div>
                              );
                            },
                          },
                          {
                            title: t('adminDashboard.table.actions', 'Actions'),
                            key: 'actions',
                            render: (record: any) => (
                              <Space size={isMobile ? 'small' : 'middle'} wrap={isMobile}>
                                <Button 
                                  type="link" 
                                  icon={<EyeOutlined />} 
                                  size={isMobile ? 'small' : 'small'}
                                  onClick={() => {
                                    Modal.info({
                                      title: 'Application Details',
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
                                  style={{ padding: isMobile ? '0 4px' : undefined, fontSize: isMobile ? '11px' : undefined }}
                                >
                                  {!isMobile && t('adminDashboard.actions.view', 'View')}
                                </Button>
                                <Button 
                                  type="link" 
                                  icon={<HomeOutlined />} 
                                  size={isMobile ? 'small' : 'small'}
                                  onClick={() => navigate(`/property/${record.apartment?._id}`)}
                                  style={{ padding: isMobile ? '0 4px' : undefined, fontSize: isMobile ? '11px' : undefined }}
                                >
                                  {!isMobile && 'Property'}
                                </Button>
                              </Space>
                            ),
                          },
                        ]}
                        rowKey="_id"
                        pagination={{
                          pageSize: isMobile ? 5 : 10,
                          showSizeChanger: !isMobile,
                          showQuickJumper: !isMobile,
                          showTotal: (total, range) => t('adminDashboard.applicationsTotal', '{{range0}}-{{range1}} of {{total}} applications', { range0: range[0], range1: range[1], total }),
                          simple: isMobile,
                          pageSizeOptions: isMobile ? undefined : ['5', '10', '20', '50']
                        }}
                        size={isMobile ? 'small' : 'middle'}
                        loading={apartmentApplicationsLoading}
                        scroll={{ x: 'max-content' }}
                        locale={{
                          emptyText: (
                            <Empty
                              description="No apartment applications yet"
                              image={Empty.PRESENTED_IMAGE_SIMPLE}
                            />
                          )
                        }}
                      />
                    </Card>
                  </div>
                )
              },
              {
                key: 'furniture',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <ShoppingOutlined />
                    {t('adminDashboard.tabs.allFurniture', 'All Furniture')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>
                    <Card 
                      title={
                        <Space>
                          <ShoppingOutlined style={{ color: '#fa8c16' }} />
                          <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {t('adminDashboard.allFurniture', 'All Furniture')} ({furniture.length})
                          </span>
                        </Space>
                      }
                      style={{ 
                        borderRadius: 16, 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                      extra={
                        <Space>
                          <Button 
                            type="primary" 
                            icon={<PlusOutlined />}
                            onClick={() => navigate('/furniture-vendor/dashboard')}
                            style={{ 
                              borderRadius: 8,
                              background: 'linear-gradient(135deg, #fa8c16, #ffa940)',
                              border: 'none',
                              boxShadow: '0 4px 12px rgba(250, 140, 22, 0.3)'
                            }}
                          >
                            {t('adminDashboard.addFurniture', 'Add Furniture')}
                          </Button>
                        </Space>
                      }
                    >
                      <Table
                        dataSource={furniture}
                        columns={furnitureColumns}
                        rowKey="_id"
                        pagination={{
                          pageSize: 10,
                          showSizeChanger: true,
                          showQuickJumper: true,
                          showTotal: (total, range) => t('adminDashboard.furnitureTotal', '{{range0}}-{{range1}} of {{total}} furniture items', { range0: range[0], range1: range[1], total }),
                        }}
                        scroll={{ x: 'max-content' }}
                        size={isMobile ? 'small' : 'middle'}
                        loading={furnitureLoading}
                      />
                    </Card>
                  </div>
                )
              },
              {
                key: 'profile',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <UserOutlined />
                    {t('adminDashboard.tabs.adminProfile', 'Admin Profile')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>
                    <Card 
                      title={
                        <Space>
                          <UserOutlined style={{ color: '#1890ff' }} />
                          <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {t('adminDashboard.adminProfileDetails', 'Admin Profile Details')}
                          </span>
                        </Space>
                      }
                      style={{ 
                        borderRadius: 16, 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      {user ? (
                        <div>
                          <Row gutter={[24, 24]}>
                            <Col xs={24} md={12}>
                              <Card 
                                title={t('adminDashboard.personalInformation', 'Personal Information')} 
                                size="small"
                                style={{ 
                                  borderRadius: 12,
                                  background: 'rgba(255,255,255,0.8)',
                                  border: '1px solid rgba(24, 144, 255, 0.2)'
                                }}
                              >
                                <Descriptions column={1} size="small">
                                  <Descriptions.Item label={t('adminDashboard.name', 'Name')}>
                                    <Text strong>{user.name || t('adminDashboard.notAvailable', 'N/A')}</Text>
                                  </Descriptions.Item>
                                  <Descriptions.Item label={t('adminDashboard.email', 'Email')}>
                                    <Text strong>{user.email || t('adminDashboard.notAvailable', 'N/A')}</Text>
                                  </Descriptions.Item>
                                  <Descriptions.Item label={t('adminDashboard.phone', 'Phone')}>
                                    <Text strong>{user.phone || t('adminDashboard.notAvailable', 'N/A')}</Text>
                                  </Descriptions.Item>
                                  <Descriptions.Item label={t('adminDashboard.role', 'Role')}>
                                    <Tag color="blue">{user.role || t('adminDashboard.notAvailable', 'N/A')}</Tag>
                                  </Descriptions.Item>
                                  <Descriptions.Item label={t('adminDashboard.userId', 'User ID')}>
                                    <Text code>{user._id || (user as any).id || t('adminDashboard.notAvailable', 'N/A')}</Text>
                                  </Descriptions.Item>
                                </Descriptions>
                              </Card>
                            </Col>
                            <Col xs={24} md={12}>
                              <Card 
                                title={t('adminDashboard.accountStatus', 'Account Status')} 
                                size="small"
                                style={{ 
                                  borderRadius: 12,
                                  background: 'rgba(255,255,255,0.8)',
                                  border: '1px solid rgba(82, 196, 26, 0.2)'
                                }}
                              >
                                <Descriptions column={1} size="small">
                                  <Descriptions.Item label={t('adminDashboard.verificationStatus', 'Verification Status')}>
                                    <Tag color={user.isVerified ? 'green' : 'orange'}>
                                      {user.isVerified ? t('adminDashboard.verified', 'Verified') : t('adminDashboard.notVerified', 'Not Verified')}
                                    </Tag>
                                  </Descriptions.Item>
                                  <Descriptions.Item label={t('adminDashboard.accountType', 'Account Type')}>
                                    <Tag color="purple">{t('adminDashboard.administrator', 'Administrator')}</Tag>
                                  </Descriptions.Item>
                                  <Descriptions.Item label={t('adminDashboard.permissions', 'Permissions')}>
                                    <Tag color="cyan">{t('adminDashboard.fullAccess', 'Full Access')}</Tag>
                                  </Descriptions.Item>
                                </Descriptions>
                              </Card>
                            </Col>
                          </Row>
                          
                          <Card 
                            title={t('adminDashboard.systemInformation', 'System Information')} 
                            size="small"
                            style={{ 
                              marginTop: 24,
                              borderRadius: 12,
                              background: 'rgba(255,255,255,0.8)',
                              border: '1px solid rgba(250, 173, 20, 0.2)'
                            }}
                          >
                            <Descriptions column={isMobile ? 1 : 2} size="small">
                              <Descriptions.Item label={t('adminDashboard.loginTime', 'Login Time')}>
                                <Text>{new Date().toLocaleString()}</Text>
                              </Descriptions.Item>
                              <Descriptions.Item label={t('adminDashboard.sessionStatus', 'Session Status')}>
                                <Tag color="green">{t('adminDashboard.active', 'Active')}</Tag>
                              </Descriptions.Item>
                              <Descriptions.Item label={t('adminDashboard.lastActivity', 'Last Activity')}>
                                <Text>{new Date().toLocaleString()}</Text>
                              </Descriptions.Item>
                              <Descriptions.Item label={t('adminDashboard.ipAddress', 'IP Address')}>
                                <Text code>127.0.0.1</Text>
                              </Descriptions.Item>
                            </Descriptions>
                          </Card>
                        </div>
                      ) : (
                        <Alert
                          message={t('adminDashboard.profileNotAvailable', 'Profile Not Available')}
                          description={t('adminDashboard.profileNotAvailableDesc', 'Unable to load admin profile information. Please try refreshing the page.')}
                          type="warning"
                          showIcon
                        />
                      )}
                    </Card>
                  </div>
                )
              },
              {
                key: 'visit-requests',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <CalendarOutlined />
                    {t('adminDashboard.tabs.visitRequests', 'Visit Requests')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>
                    <Card 
                      title={
                        <Space>
                          <CalendarOutlined style={{ color: '#13c2c2' }} />
                          <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {t('adminDashboard.allVisitRequests', 'All Visit Requests')} ({visitRequests.length})
                          </span>
                        </Space>
                      }
                      style={{ 
                        borderRadius: 16, 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      <Table
                        dataSource={visitRequests}
                        columns={[
                          {
                            title: t('adminDashboard.table.property', 'Property'),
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
                            title: t('adminDashboard.table.user', 'User'),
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
                            title: t('adminDashboard.table.visitDetails', 'Visit Details'),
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
                            title: t('adminDashboard.status', 'Status'),
                            dataIndex: 'status',
                            key: 'status',
                            render: (status: string) => {
                              const colors: { [key: string]: string } = {
                                pending: 'orange',
                                confirmed: 'green',
                                cancelled: 'red',
                                completed: 'blue'
                              };
                              const statusTranslations: { [key: string]: string } = {
                                pending: t('adminDashboard.pending', 'Pending'),
                                confirmed: t('adminDashboard.confirmed', 'Confirmed'),
                                cancelled: t('adminDashboard.cancelled', 'Cancelled'),
                                completed: t('adminDashboard.completed', 'Completed')
                              };
                              return (
                                <Tag color={colors[status] || 'default'}>
                                  {statusTranslations[status] || status.charAt(0).toUpperCase() + status.slice(1)}
                                </Tag>
                              );
                            }
                          },
                          {
                            title: t('adminDashboard.table.company', 'Company'),
                            dataIndex: 'companyName',
                            key: 'companyName',
                            render: (text: string) => (
                              <span>{text || t('adminDashboard.notAvailable', 'N/A')}</span>
                            )
                          },
                          {
                            title: t('adminDashboard.table.created', 'Created'),
                            dataIndex: 'createdAt',
                            key: 'createdAt',
                            render: (date: string) => (
                              <span>{new Date(date).toLocaleDateString()}</span>
                            )
                          },
                          {
                            title: t('adminDashboard.table.actions', 'Actions'),
                            key: 'actions',
                            render: (_, record: VisitRequest) => (
                              <Space>
                                <Button 
                                  type="link" 
                                  icon={<EyeOutlined />} 
                                  size="small"
                                  onClick={() => {
                                    // View visit request details
                                    message.info(t('adminDashboard.viewVisitRequestDetails', 'View visit request details'));
                                  }}
                                >
                                  {t('adminDashboard.actions.view', 'View')}
                                </Button>
                                <Button 
                                  type="link" 
                                  icon={<CheckOutlined />} 
                                  size="small"
                                  onClick={async () => {
                                    try {
                                      await visitRequestService.updateVisitRequestStatus(record._id, 'confirmed');
                                      message.success(t('adminDashboard.visitRequestConfirmed', 'Visit request confirmed!'));
                                      // Refresh the list
                                      const response = await visitRequestService.getAllVisitRequests();
                                      if (response.success && response.data) {
                                        setVisitRequests(response.data);
                                      }
                                    } catch (error) {
                                      message.error(t('adminDashboard.failedToConfirm', 'Failed to confirm visit request'));
                                    }
                                  }}
                                >
                                  {t('adminDashboard.confirm', 'Confirm')}
                                </Button>
                                <Button 
                                  type="link" 
                                  icon={<CloseOutlined />} 
                                  size="small" 
                                  danger
                                  onClick={async () => {
                                    try {
                                      await visitRequestService.updateVisitRequestStatus(record._id, 'cancelled');
                                      message.success(t('adminDashboard.visitRequestCancelled', 'Visit request cancelled!'));
                                      // Refresh the list
                                      const response = await visitRequestService.getAllVisitRequests();
                                      if (response.success && response.data) {
                                        setVisitRequests(response.data);
                                      }
                                    } catch (error) {
                                      message.error(t('adminDashboard.failedToCancel', 'Failed to cancel visit request'));
                                    }
                                  }}
                                >
                                  {t('adminDashboard.cancel', 'Cancel')}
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
                          showTotal: (total, range) => t('adminDashboard.visitRequestsTotal', '{{range0}}-{{range1}} of {{total}} visit requests', { range0: range[0], range1: range[1], total }),
                        }}
                        scroll={{ x: 'max-content' }}
                        size={isMobile ? 'small' : 'middle'}
                        loading={visitRequestsLoading}
                      />
                    </Card>
                  </div>
                )
              },
              {
                key: 'companies',
                label: (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8,
                    fontWeight: 500
                  }}>
                    <TeamOutlined />
                    {t('adminDashboard.tabs.companies', 'Company Applications')}
                  </span>
                ),
                children: (
                  <div style={{ padding: '0 8px' }}>
                    <Card 
                      title={
                        <Space>
                          <TeamOutlined style={{ color: '#722ed1' }} />
                          <span style={{ fontWeight: 600, fontSize: 16 }}>
                            {t('adminDashboard.companyApplications', 'Company Applications')} ({companies.length})
                          </span>
                        </Space>
                      }
                      extra={
                        <Button 
                          icon={<ReloadOutlined />}
                          onClick={loadCompanies}
                        >
                          {t('adminDashboard.refresh', 'Refresh')}
                        </Button>
                      }
                      style={{ 
                        borderRadius: 16, 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                      }}
                    >
                      <Table
                        dataSource={companies}
                        columns={[
                          {
                            title: t('adminDashboard.table.companyName', 'Company Name'),
                            dataIndex: 'name',
                            key: 'name',
                            render: (text: string) => <Text strong>{text}</Text>
                          },
                          {
                            title: t('adminDashboard.table.businessType', 'Business Type'),
                            dataIndex: 'businessType',
                            key: 'businessType',
                            render: (type: string) => type ? <Tag>{type}</Tag> : <Text type="secondary">N/A</Text>
                          },
                          {
                            title: t('adminDashboard.table.contactPerson', 'Contact Person'),
                            dataIndex: 'contactPerson',
                            key: 'contactPerson'
                          },
                          {
                            title: t('adminDashboard.table.email', 'Email'),
                            key: 'email',
                            render: (_, record: any) => record.email || record.user?.email || 'N/A'
                          },
                          {
                            title: t('adminDashboard.table.phone', 'Phone'),
                            dataIndex: 'phone',
                            key: 'phone'
                          },
                          {
                            title: t('adminDashboard.table.status', 'Status'),
                            dataIndex: 'status',
                            key: 'status',
                            render: (status: string) => {
                              const colors: { [key: string]: string } = {
                                pending: 'orange',
                                approved: 'green',
                                rejected: 'red'
                              };
                              return (
                                <Tag color={colors[status] || 'default'}>
                                  {status?.charAt(0).toUpperCase() + status?.slice(1)}
                                </Tag>
                              );
                            }
                          },
                          {
                            title: t('adminDashboard.table.createdAt', 'Created'),
                            dataIndex: 'createdAt',
                            key: 'createdAt',
                            render: (date: string) => date ? new Date(date).toLocaleDateString() : 'N/A'
                          },
                          {
                            title: t('adminDashboard.table.actions', 'Actions'),
                            key: 'actions',
                            render: (_, record: any) => (
                              <Space>
                                <Button 
                                  type="link" 
                                  icon={<EyeOutlined />} 
                                  size="small"
                                  onClick={() => {
                                    setSelectedCompany(record);
                                    setCompanyModalVisible(true);
                                  }}
                                >
                                  {t('adminDashboard.actions.view', 'View')}
                                </Button>
                                {record.status === 'pending' && (
                                  <>
                                    <Button 
                                      type="link" 
                                      icon={<CheckCircleOutlined />} 
                                      size="small"
                                      style={{ color: '#52c41a' }}
                                      onClick={async () => {
                                        try {
                                          const result = await companyService.approveCompany(record._id);
                                          if (result.success) {
                                            message.success(t('adminDashboard.companyApproved', 'Company approved successfully!'));
                                            loadCompanies();
                                          } else {
                                            message.error(result.message || t('adminDashboard.failedToApprove', 'Failed to approve company'));
                                          }
                                        } catch (error) {
                                          message.error(t('adminDashboard.failedToApprove', 'Failed to approve company'));
                                        }
                                      }}
                                    >
                                      {t('adminDashboard.approve', 'Approve')}
                                    </Button>
                                    <Button 
                                      type="link" 
                                      icon={<CloseCircleOutlined />} 
                                      size="small" 
                                      danger
                                      onClick={async () => {
                                        try {
                                          const result = await companyService.rejectCompany(record._id);
                                          if (result.success) {
                                            message.success(t('adminDashboard.companyRejected', 'Company rejected'));
                                            loadCompanies();
                                          } else {
                                            message.error(result.message || t('adminDashboard.failedToReject', 'Failed to reject company'));
                                          }
                                        } catch (error) {
                                          message.error(t('adminDashboard.failedToReject', 'Failed to reject company'));
                                        }
                                      }}
                                    >
                                      {t('adminDashboard.reject', 'Reject')}
                                    </Button>
                                  </>
                                )}
                              </Space>
                            )
                          }
                        ]}
                        rowKey="_id"
                        pagination={{
                          pageSize: 10,
                          showSizeChanger: true,
                          showQuickJumper: true,
                          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} companies`,
                        }}
                        scroll={{ x: 'max-content' }}
                        size={isMobile ? 'small' : 'middle'}
                        loading={companiesLoading}
                      />
                    </Card>
                  </div>
                )
              }
            ]}
          />
        </Content>
      </Layout>

      {/* Property Details Modal */}
      <Modal
        title={
          <Space>
            <HomeOutlined />
            <span>{t('adminDashboard.propertyDetails', 'Property Details')}</span>
          </Space>
        }
        open={propertyModalVisible}
        onCancel={() => setPropertyModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPropertyModalVisible(false)}>
            {t('adminDashboard.close', 'Close')}
          </Button>,
          <Button key="edit" type="primary">
            {t('adminDashboard.editProperty', 'Edit Property')}
          </Button>
        ]}
        width={isMobile ? '95vw' : 800}
        centered
        style={{ maxWidth: isMobile ? '95vw' : 800 }}
      >
        {selectedProperty && (
          <div>
            {/* Property Images */}
            <div style={{ marginBottom: isMobile ? 16 : 24 }}>
              <Image.PreviewGroup>
                <div style={{ display: 'flex', gap: isMobile ? 4 : 8, overflowX: 'auto' }}>
                  {selectedProperty.images.map((image, index) => (
                    <Image
                      key={index}
                      width={isMobile ? 80 : 120}
                      height={isMobile ? 60 : 80}
                      src={image}
                      style={{ objectFit: 'cover', borderRadius: 4 }}
                    />
                  ))}
                </div>
              </Image.PreviewGroup>
            </div>

            {/* Property Information */}
            <Descriptions title={t('adminDashboard.propertyInformation', 'Property Information')} bordered column={isMobile ? 1 : 2}>
              <Descriptions.Item label={t('adminDashboard.propertyTitle', 'Title')} span={2}>
                {selectedProperty.title}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.description', 'Description')} span={2}>
                {selectedProperty.description}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.rent', 'Rent')}>
                ¥{selectedProperty.rent.toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.location', 'Location')}>
                {selectedProperty.location}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.layout', 'Layout')}>
                {selectedProperty.layout}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.size', 'Size')}>
                {selectedProperty.size} {t('adminDashboard.sqm', 'sqm')}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.status', 'Status')}>
                <Tag color={getPropertyStatusColor(selectedProperty.status)}>
                  {t(`adminDashboard.${selectedProperty.status}`, selectedProperty.status.charAt(0).toUpperCase() + selectedProperty.status.slice(1))}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.featured', 'Featured')}>
                <Tag color={selectedProperty.isFeatured ? 'green' : 'default'}>
                  {selectedProperty.isFeatured ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.furnished', 'Furnished')}>
                <Tag color={selectedProperty.furnished ? 'green' : 'default'}>
                  {selectedProperty.furnished ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.petFriendly', 'Pet Friendly')}>
                <Tag color={selectedProperty.petFriendly ? 'green' : 'default'}>
                  {selectedProperty.petFriendly ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.visaFriendly', 'Visa Friendly')}>
                <Tag color={selectedProperty.visaFriendly ? 'green' : 'default'}>
                  {selectedProperty.visaFriendly ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.noGuarantor', 'No Guarantor')}>
                <Tag color={selectedProperty.noGuarantor ? 'green' : 'default'}>
                  {selectedProperty.noGuarantor ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            {/* Company Information */}
            <Descriptions title={t('adminDashboard.companyInformation', 'Company Information')} bordered column={isMobile ? 1 : 2} style={{ marginTop: isMobile ? 16 : 24 }}>
              <Descriptions.Item label={t('adminDashboard.companyName', 'Company Name')}>
                {typeof selectedProperty.company === 'object' && selectedProperty.company !== null
                  ? selectedProperty.company.name
                  : typeof selectedProperty.company === 'string'
                  ? selectedProperty.company
                  : t('app.name', 'SeaHome Net')}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.email', 'Email')}>
                {typeof selectedProperty.company === 'object' && selectedProperty.company !== null
                  ? selectedProperty.company.email
                  : t('adminDashboard.defaultEmail', 'info@seahome.com')}
              </Descriptions.Item>
            </Descriptions>

            {/* Dates */}
            <Descriptions title={t('adminDashboard.timeline', 'Timeline')} bordered column={isMobile ? 1 : 2} style={{ marginTop: isMobile ? 16 : 24 }}>
              <Descriptions.Item label={t('adminDashboard.created', 'Created')}>
                {selectedProperty.createdAt}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.lastUpdated', 'Last Updated')}>
                {selectedProperty.updatedAt}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      {/* Furniture Details Modal */}
      <Modal
        title={
          <Space>
            <ShoppingOutlined />
            <span>{t('adminDashboard.furnitureDetails', 'Furniture Details')}</span>
          </Space>
        }
        open={furnitureModalVisible}
        onCancel={() => setFurnitureModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setFurnitureModalVisible(false)}>
            {t('adminDashboard.close', 'Close')}
          </Button>
        ]}
        width={isMobile ? '95vw' : 800}
        centered
        style={{ maxWidth: isMobile ? '95vw' : 800 }}
      >
        {selectedFurniture && (
          <div>
            {/* Furniture Images */}
            {selectedFurniture.images && selectedFurniture.images.length > 0 && (
              <div style={{ marginBottom: isMobile ? 16 : 24 }}>
                <Image.PreviewGroup>
                  <div style={{ display: 'flex', gap: isMobile ? 4 : 8, overflowX: 'auto' }}>
                    {selectedFurniture.images.map((image, index) => (
                      <Image
                        key={index}
                        width={isMobile ? 80 : 120}
                        height={isMobile ? 60 : 80}
                        src={image}
                        style={{ objectFit: 'cover', borderRadius: 4 }}
                      />
                    ))}
                  </div>
                </Image.PreviewGroup>
              </div>
            )}

            {/* Furniture Information */}
            <Descriptions title={t('adminDashboard.furnitureInformation', 'Furniture Information')} bordered column={isMobile ? 1 : 2}>
              <Descriptions.Item label={t('adminDashboard.name', 'Name')} span={2}>
                {selectedFurniture.name}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.description', 'Description')} span={2}>
                {selectedFurniture.description}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.price', 'Price')}>
                ¥{selectedFurniture.price.toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.category', 'Category')}>
                <Tag color="blue">{selectedFurniture.category}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.stock', 'Stock')}>
                <Badge status={selectedFurniture.stock > 0 ? 'success' : 'error'} text={selectedFurniture.stock.toString()} />
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.status', 'Status')}>
                <Tag color={
                  selectedFurniture.status === 'active' ? 'green' :
                  selectedFurniture.status === 'inactive' ? 'orange' :
                  selectedFurniture.status === 'out_of_stock' ? 'red' : 'gray'
                }>
                  {t(`adminDashboard.furnitureStatus.${selectedFurniture.status}`, selectedFurniture.status.replace('_', ' ').toUpperCase())}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.sku', 'SKU')}>
                {selectedFurniture.sku}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.rating', 'Rating')}>
                <Space>
                  <StarOutlined style={{ color: '#faad14' }} />
                  <span>{selectedFurniture.rating.toFixed(1)} ({selectedFurniture.reviewCount} {t('adminDashboard.reviews', 'reviews')})</span>
                </Space>
              </Descriptions.Item>
              {selectedFurniture.vendor && (
                <>
                  <Descriptions.Item label={t('adminDashboard.vendor', 'Vendor')}>
                    {selectedFurniture.vendor.companyName}
                  </Descriptions.Item>
                  <Descriptions.Item label={t('adminDashboard.email', 'Email')}>
                    {selectedFurniture.vendor.email || t('adminDashboard.notAvailable', 'N/A')}
                  </Descriptions.Item>
                </>
              )}
              {selectedFurniture.dimensions && (
                <Descriptions.Item label={t('adminDashboard.dimensions', 'Dimensions')} span={2}>
                  {selectedFurniture.dimensions.length} × {selectedFurniture.dimensions.width} × {selectedFurniture.dimensions.height} {selectedFurniture.dimensions.unit}
                </Descriptions.Item>
              )}
              {selectedFurniture.material && selectedFurniture.material.length > 0 && (
                <Descriptions.Item label={t('adminDashboard.material', 'Material')} span={2}>
                  {selectedFurniture.material.join(', ')}
                </Descriptions.Item>
              )}
              {selectedFurniture.color && selectedFurniture.color.length > 0 && (
                <Descriptions.Item label={t('adminDashboard.color', 'Color')} span={2}>
                  {selectedFurniture.color.join(', ')}
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Modal>

      {/* Company Application Details Modal */}
      <Modal
        title={
          <Space>
            <TeamOutlined />
            <span>{t('adminDashboard.companyDetails', 'Company Application Details')}</span>
          </Space>
        }
        open={companyModalVisible}
        onCancel={() => {
          setCompanyModalVisible(false);
          setSelectedCompany(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setCompanyModalVisible(false);
            setSelectedCompany(null);
          }}>
            {t('adminDashboard.close', 'Close')}
          </Button>,
          ...(selectedCompany?.status === 'pending' ? [
            <Button 
              key="reject" 
              danger
              onClick={async () => {
                try {
                  const result = await companyService.rejectCompany(selectedCompany._id);
                  if (result.success) {
                    message.success(t('adminDashboard.companyRejected', 'Company rejected'));
                    setCompanyModalVisible(false);
                    setSelectedCompany(null);
                    loadCompanies();
                  } else {
                    message.error(result.message || t('adminDashboard.failedToReject', 'Failed to reject company'));
                  }
                } catch (error) {
                  message.error(t('adminDashboard.failedToReject', 'Failed to reject company'));
                }
              }}
            >
              {t('adminDashboard.reject', 'Reject')}
            </Button>,
            <Button 
              key="approve" 
              type="primary"
              onClick={async () => {
                try {
                  const result = await companyService.approveCompany(selectedCompany._id);
                  if (result.success) {
                    message.success(t('adminDashboard.companyApproved', 'Company approved successfully!'));
                    setCompanyModalVisible(false);
                    setSelectedCompany(null);
                    loadCompanies();
                  } else {
                    message.error(result.message || t('adminDashboard.failedToApprove', 'Failed to approve company'));
                  }
                } catch (error) {
                  message.error(t('adminDashboard.failedToApprove', 'Failed to approve company'));
                }
              }}
            >
              {t('adminDashboard.approve', 'Approve')}
            </Button>
          ] : [])
        ]}
        width={isMobile ? '95vw' : 900}
        centered
        style={{ maxWidth: isMobile ? '95vw' : 900 }}
      >
        {selectedCompany && (
          <div>
            <Descriptions title={t('adminDashboard.companyInformation', 'Company Information')} bordered column={isMobile ? 1 : 2}>
              <Descriptions.Item label={t('adminDashboard.companyName', 'Company Name')} span={2}>
                <Text strong>{selectedCompany.name}</Text>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.businessType', 'Business Type')}>
                <Tag>{selectedCompany.businessType || 'N/A'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.status', 'Status')}>
                <Tag color={selectedCompany.status === 'pending' ? 'orange' : selectedCompany.status === 'approved' ? 'green' : 'red'}>
                  {selectedCompany.status?.charAt(0).toUpperCase() + selectedCompany.status?.slice(1)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.contactPerson', 'Contact Person')}>
                {selectedCompany.contactPerson || 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.email', 'Email')}>
                {selectedCompany.email || selectedCompany.user?.email || 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.phone', 'Phone')}>
                {selectedCompany.phone || 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.address', 'Address')} span={2}>
                {selectedCompany.address || 'N/A'}
              </Descriptions.Item>
              {selectedCompany.prefecture && (
                <Descriptions.Item label={t('adminDashboard.prefecture', 'Prefecture')}>
                  {selectedCompany.prefecture}
                </Descriptions.Item>
              )}
              {selectedCompany.city && (
                <Descriptions.Item label={t('adminDashboard.city', 'City')}>
                  {selectedCompany.city}
                </Descriptions.Item>
              )}
              <Descriptions.Item label={t('adminDashboard.website', 'Website')}>
                {selectedCompany.website ? (
                  <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer">
                    {selectedCompany.website}
                  </a>
                ) : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.yearsInBusiness', 'Years in Business')}>
                {selectedCompany.yearsInBusiness || 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.numberOfProperties', 'Number of Properties')}>
                {selectedCompany.numberOfProperties || 'N/A'}
              </Descriptions.Item>
              {selectedCompany.licenseNumber && (
                <Descriptions.Item label={t('adminDashboard.licenseNumber', 'License Number')}>
                  {selectedCompany.licenseNumber}
                </Descriptions.Item>
              )}
              {selectedCompany.motivation && (
                <Descriptions.Item label={t('adminDashboard.motivation', 'Motivation')} span={2}>
                  {selectedCompany.motivation}
                </Descriptions.Item>
              )}
              {selectedCompany.additionalInfo && (
                <Descriptions.Item label={t('adminDashboard.additionalInfo', 'Additional Information')} span={2}>
                  {selectedCompany.additionalInfo}
                </Descriptions.Item>
              )}
              <Descriptions.Item label={t('adminDashboard.created', 'Created')}>
                {selectedCompany.createdAt ? new Date(selectedCompany.createdAt).toLocaleString() : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.lastUpdated', 'Last Updated')}>
                {selectedCompany.updatedAt ? new Date(selectedCompany.updatedAt).toLocaleString() : 'N/A'}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

    </Layout>
  );
};

export default AdminDashboard; 