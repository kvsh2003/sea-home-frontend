import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import apartmentService from '../services/apartmentService';
import { furnitureService, Furniture } from '../services/furnitureService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import { useAuth } from '../contexts/AuthContext';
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
  Popconfirm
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
  CloseOutlined
} from '@ant-design/icons';
import userService from '../services/userService';
import notificationService from '../services/notificationService';
import inquiryService from '../services/inquiryService';
import propertyRequestService from '../services/propertyRequestService';

const { Title, Text } = Typography;
const { Header, Content, Sider } = Layout;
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
  status: 'active' | 'rejected';
  createdAt: string;
  updatedAt: string;
  // Computed fields for display
  views?: number;
  inquiries?: number;
  rating?: number;
}

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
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
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [furnitureLoading, setFurnitureLoading] = useState(false);
  const [visitRequests, setVisitRequests] = useState<VisitRequest[]>([]);
  const [visitRequestsLoading, setVisitRequestsLoading] = useState(false);
  const [agentTasks, setAgentTasks] = useState<any[]>([]);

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


  // Load properties on component mount
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const response = await apartmentService.getAllApartmentsForAdmin();
        if (response.success && response.data) {
          setProperties(response.data);
        } else {
          setProperties([]);
        }
      } catch (error) {
        console.error('Error fetching properties:', error);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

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
    const fetchFurniture = async () => {
      try {
        setFurnitureLoading(true);
        const response = await furnitureService.getAllFurniture();
        if (response.furniture) {
          setFurniture(response.furniture);
        } else {
          console.error('Failed to fetch furniture:', response);
        }
      } catch (error) {
        console.error('Error fetching furniture:', error);
      } finally {
        setFurnitureLoading(false);
      }
    };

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

  // Listen for new furniture added
  useEffect(() => {
    const handleNewFurniture = (event: MessageEvent) => {
      if (event.data.type === 'NEW_FURNITURE_ADDED') {
        message.success(t('adminDashboard.newFurnitureAdded', 'New furniture added! Refreshing admin dashboard...'));
        // Refresh furniture list
        const fetchFurniture = async () => {
          try {
            setFurnitureLoading(true);
            const response = await furnitureService.getAllFurniture();
            if (response.furniture) {
              setFurniture(response.furniture);
            }
          } catch (error) {
            console.error('Error fetching furniture:', error);
          } finally {
            setFurnitureLoading(false);
          }
        };
        fetchFurniture();
      }
    };

    // Check for new furniture in localStorage on page focus
    const handleFocus = () => {
      const newFurniture = localStorage.getItem('newFurniture');
      if (newFurniture) {
        localStorage.removeItem('newFurniture');
        message.success(t('adminDashboard.newFurnitureDetected', 'New furniture detected! Refreshing admin dashboard...'));
        // Refresh furniture list
        const fetchFurniture = async () => {
          try {
            setFurnitureLoading(true);
            const response = await furnitureService.getAllFurniture();
            if (response.furniture) {
              setFurniture(response.furniture);
            }
          } catch (error) {
            console.error('Error fetching furniture:', error);
          } finally {
            setFurnitureLoading(false);
          }
        };
        fetchFurniture();
      }
    };

    window.addEventListener('message', handleNewFurniture);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('message', handleNewFurniture);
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
        return <Tag color="green" icon={<CheckCircleOutlined />}>Completed</Tag>;
      case 'pending':
        return <Tag color="orange" icon={<ClockCircleOutlined />}>Pending</Tag>;
      case 'failed':
        return <Tag color="red" icon={<ExclamationCircleOutlined />}>Failed</Tag>;
      default:
        return <Tag>Unknown</Tag>;
    }
  };

  const getHealthStatus = (status: string) => {
    switch (status) {
      case 'good':
        return <Badge status="success" text="Good" />;
      case 'warning':
        return <Badge status="warning" text="Warning" />;
      case 'critical':
        return <Badge status="error" text="Critical" />;
      default:
        return <Badge status="default" text="Unknown" />;
    }
  };

  const getPropertyStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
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

  const handleDeleteProperty = async (propertyId: string) => {
    try {
      setLoading(true);
      await apartmentService.deleteApartment(propertyId);
      setProperties(prev => prev.filter(p => p._id !== propertyId));
      message.success('Apartment deleted successfully');
    } catch (error) {
      console.error('Error deleting apartment:', error);
      message.error('Failed to delete apartment');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeatured = (propertyId: string) => {
    setProperties(properties.map(p => 
      p._id === propertyId ? { ...p, isFeatured: !p.isFeatured } : p
    ));
  };

  const handleUpdateStatus = (propertyId: string, newStatus: Property['status']) => {
    setProperties(properties.map(p => 
      p._id === propertyId ? { ...p, status: newStatus } : p
    ));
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
      render: (text: string, record: Property) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src={record.images?.[0] || 'https://via.placeholder.com/60x40?text=No+Image'} 
            alt={text} 
            style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 12 }}
          />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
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
      render: (company: Property['company']) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{company?.name || t('adminDashboard.notAvailable', 'N/A')}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{company?.email || t('adminDashboard.notAvailable', 'N/A')}</div>
        </div>
      )
    },
    {
      title: t('adminDashboard.table.rent', 'Rent'),
      dataIndex: 'rent',
      key: 'rent',
      render: (rent: number, record: Property) => (
        <span style={{ fontWeight: 'bold', color: '#1890ff' }}>
          ¥{rent ? rent.toLocaleString() : t('adminDashboard.notAvailable', 'N/A')}
        </span>
      )
    },
    {
      title: t('adminDashboard.table.layout', 'Layout'),
      dataIndex: 'layout',
      key: 'layout',
      render: (layout: string) => <span>{layout || t('adminDashboard.notAvailable', 'N/A')}</span>
    },
    {
      title: t('adminDashboard.table.size', 'Size'),
      dataIndex: 'area',
      key: 'area',
      render: (area: number) => <span>{area ? `${area} sqm` : t('adminDashboard.notAvailable', 'N/A')}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getPropertyStatusColor(status || 'active')}>
          {status ? status.charAt(0).toUpperCase() + status.slice(1) : t('adminDashboard.notAvailable', 'N/A')}
        </Tag>
      )
    },
    {
      title: t('adminDashboard.table.featured', 'Featured'),
      dataIndex: 'isFeatured',
      key: 'isFeatured',
      render: (isFeatured: boolean) => (
        <Tag color={isFeatured ? 'green' : 'default'}>
          {isFeatured ? t('adminDashboard.yes', 'Yes') : t('adminDashboard.no', 'No')}
        </Tag>
      )
    },
    {
      title: t('adminDashboard.table.actions', 'Actions'),
      key: 'actions',
      render: (_: any, record: Property) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => handleViewProperty(record)}
          >
            {t('adminDashboard.actions.view', 'View')}
          </Button>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            size="small"
          >
            {t('adminDashboard.actions.edit', 'Edit')}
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

  const furnitureColumns = [
    {
      title: t('adminDashboard.table.product', 'Product'),
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Furniture) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src={record.thumbnail || 'https://via.placeholder.com/60x40?text=No+Image'} 
            alt={text} 
            style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 12 }}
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
      title: 'Status',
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
          >
            {t('adminDashboard.actions.view', 'View')}
          </Button>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            size="small"
          >
            {t('adminDashboard.actions.edit', 'Edit')}
          </Button>
          <Button 
            type="link" 
            icon={<DeleteOutlined />} 
            size="small" 
            danger
          >
            {t('adminDashboard.actions.delete', 'Delete')}
          </Button>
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
      title: t('adminDashboard.quickActions.supportAgent', 'Support Agent'),
      icon: <CustomerServiceOutlined />,
      color: '#722ed1',
      description: t('adminDashboard.quickActions.supportAgentDesc', 'Handle customer support and inquiries'),
      action: () => navigate('/admin/support-agent')
    },
    {
      title: t('adminDashboard.quickActions.analyticsFinancial', 'Analytics & Financial'),
      icon: <BarChartOutlined />,
      color: '#52c41a',
      description: t('adminDashboard.quickActions.analyticsFinancialDesc', 'View detailed analytics and financial reports'),
      action: () => navigate('/admin/analytics-financial')
    },
    {
      title: t('adminDashboard.quickActions.apartmentInquiries', 'Apartment Inquiries'),
      icon: <FileAddOutlined />,
      color: '#faad14',
      description: t('adminDashboard.quickActions.apartmentInquiriesDesc', 'Manage apartment listings and inquiries'),
      action: () => navigate('/admin/apartments-inquiries')
    },
    {
      title: t('adminDashboard.quickActions.newsBlog', 'News & Blog'),
      icon: <EditOutlined />,
      color: '#13c2c2',
      description: t('adminDashboard.quickActions.newsBlogDesc', 'Manage news articles and blog posts'),
      action: () => navigate('/admin/news-blog')
    },
    {
      title: t('adminDashboard.quickActions.marketing', 'Marketing'),
      icon: <StarOutlined />,
      color: '#eb2f96',
      description: t('adminDashboard.quickActions.marketingDesc', 'Manage marketing campaigns and promotions'),
      action: () => navigate('/marketing')
    },
    {
      title: t('adminDashboard.quickActions.chatSpot', 'ChatSpot'),
      icon: <MessageOutlined />,
      color: '#722ed1',
      description: t('adminDashboard.quickActions.chatSpotDesc', 'Monitor and manage chat communications'),
      action: () => navigate('/ChatSpot')
    },
    {
      title: t('adminDashboard.quickActions.agentDashboard', 'Agent Dashboard'),
      icon: <UserOutlined />,
      color: '#52c41a',
      description: t('adminDashboard.quickActions.agentDashboardDesc', 'Access agent-specific dashboard'),
      action: () => navigate('/agent-dashboard')
    },
    {
      title: t('adminDashboard.quickActions.agentManagement', 'Agent Management'),
      icon: <TeamOutlined />,
      color: '#f5222d',
      description: t('adminDashboard.quickActions.agentManagementDesc', 'Manage agents, salaries, and performance'),
      action: () => navigate('/admin/agent-management')
    },
    {
      title: t('adminDashboard.quickActions.furnitureManagement', 'Furniture Management'),
      icon: <ShoppingOutlined />,
      color: '#fa8c16',
      description: t('adminDashboard.quickActions.furnitureManagementDesc', 'Manage all furniture listings and inventory'),
      action: () => navigate('/admin/furniture')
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
      title: translate('adminDashboard.quickActions.agentPropertyRequests', 'Agent Property Requests'),
      icon: <TeamOutlined />,
      color: '#13c2c2',
      description: translate('adminDashboard.quickActions.agentPropertyRequestsDesc', 'View all property requests created by agents from their dashboards'),
      action: () => navigate('/admin/apartments-inquiries?tab=agent-property-requests')
    }
  ];

  return (
    <Layout className="admin-dashboard" style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <style>
        {`
          .admin-dashboard .ant-layout-header {
            position: fixed !important;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1000 !important;
            width: 100% !important;
            height: 80px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding: 0 32px !important;
          }
          .admin-dashboard .ant-layout-content {
            margin-top: 80px !important;
            padding-top: 0 !important;
          }
          .admin-dashboard .ant-layout-header a {
            display: flex !important;
            align-items: center !important;
            height: 100% !important;
            text-decoration: none !important;
          }
          .admin-dashboard .ant-layout-header img {
            display: block !important;
            height: 32px !important;
            width: auto !important;
            object-fit: contain !important;
          }
          .admin-dashboard .ant-layout-header .ant-space {
            display: flex !important;
            align-items: center !important;
          }
        `}
      </style>
      <Header style={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.2)'
      }}>
        <Link to="/" style={{ 
          textDecoration: 'none', 
          display: 'flex', 
          alignItems: 'center', 
          height: '100%',
          padding: '12px 0'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px'
          }}>
            <img 
              src="/logo-image.png" 
              alt="SeaHome Net Logo" 
              style={{ 
                height: '32px',
                width: 'auto',
                objectFit: 'contain'
              }}
            />
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '2px'
            }}>
              <span 
                style={{ 
                  fontSize: '1.3rem', 
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  color: '#667eea',
                  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  lineHeight: 1,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                SeaHome Net
              </span>
              <span 
                style={{
                  fontSize: '10px',
                  color: '#8c8c8c',
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                  lineHeight: 1
                }}
              >
                {t('adminDashboard.title', 'Admin Dashboard')}
              </span>
            </div>
          </div>
        </Link>
        <Space size="large">
          <Button 
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/list-property')}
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
          <Badge count={5} size="small">
            <Button 
              type="text" 
              icon={<BellOutlined />} 
              size="large" 
              style={{ 
                borderRadius: 8,
                width: 48,
                height: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            />
          </Badge>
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
        </Space>
      </Header>

      <Layout style={{ padding: '24px', background: 'transparent' }}>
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

        <Content style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: 16, 
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          padding: 0,
          overflow: 'hidden'
        }}>
          <Tabs
            defaultActiveKey="overview"
            style={{ padding: '24px' }}
            tabBarStyle={{ 
              marginBottom: 24,
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 12,
              padding: '8px',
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
                    {/* System Health Alert */}
                    <Alert
                      message={t('adminDashboard.systemNotice', 'System Notice')}
                      description={t('adminDashboard.systemNoticeDesc', 'Database performance is running at 87.5%. Consider optimization for better performance.')}
                      type="warning"
                      showIcon
                      style={{ 
                        marginBottom: 24,
                        borderRadius: 12,
                        background: 'rgba(255, 193, 7, 0.1)',
                        border: '1px solid rgba(255, 193, 7, 0.3)'
                      }}
                      action={
                        <Button size="small" type="link" style={{ color: '#faad14' }}>
                          {t('adminDashboard.viewDetails', 'View Details')}
                        </Button>
                      }
                    />

                    {/* Dashboard Metrics */}
                    <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
                      {dashboardMetrics.map((metric, index) => (
                        <Col xs={24} sm={12} lg={6} key={index}>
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
                                  width: 48, 
                                  height: 48, 
                                  borderRadius: 12, 
                                  background: `${metric.color}15`, 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  justifyContent: 'center',
                                  marginRight: 12
                                                                 }}>
                                   <div style={{ color: metric.color, fontSize: 20 }}>
                                     {metric.prefix}
                                   </div>
                                 </div>
                              }
                              suffix={metric.suffix}
                              valueStyle={{ 
                                color: metric.color, 
                                fontSize: 28, 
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

                    <Row gutter={[24, 24]}>
                      {/* Recent Activity */}
                      <Col xs={24} lg={16}>
                        <Card 
                          title={
                            <Space>
                              <BellOutlined style={{ color: '#1890ff' }} />
                              <span style={{ fontWeight: 600, fontSize: 16 }}>Recent Activity</span>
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
                              View All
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
                                      <Text type="secondary">by {item.user}</Text>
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

                      {/* System Health */}
                      <Col xs={24} lg={8}>
                        <Card 
                          title={
                            <Space>
                              <SettingOutlined style={{ color: '#52c41a' }} />
                              <span style={{ fontWeight: 600, fontSize: 16 }}>{t('adminDashboard.systemHealth', 'System Health')}</span>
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
                          <Space direction="vertical" style={{ width: '100%' }} size="large">
                            {systemHealth.map((health, index) => (
                              <div key={index}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                  <Text>{health.metric}</Text>
                                  {getHealthStatus(health.status)}
                                </div>
                                <Progress 
                                  percent={health.value} 
                                  strokeColor={health.color}
                                  showInfo={false}
                                  size="small"
                                />
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {health.value}%
                                </Text>
                              </div>
                            ))}
                          </Space>
                        </Card>
                      </Col>
                    </Row>

                    {/* Quick Stats Table */}
                    <Row gutter={[24, 24]} style={{ marginTop: 32 }}>
                      <Col span={24}>
                        <Card 
                          title={
                            <span style={{ fontWeight: 600, fontSize: 16 }}>
                              {t('adminDashboard.platformOverview', 'Platform Overview')}
                            </span>
                          }
                          style={{ 
                            borderRadius: 16, 
                            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.2)'
                          }}
                        >
                          <Row gutter={[24, 24]}>
                            <Col xs={24} sm={12} md={6}>
                              <div style={{ textAlign: 'center', padding: '20px' }}>
                                <Title level={2} style={{ color: '#1890ff', margin: 0 }}>1,247</Title>
                                <Text type="secondary">{t('adminDashboard.totalApartments', 'Total Apartments')}</Text>
                              </div>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                              <div style={{ textAlign: 'center', padding: '20px' }}>
                                <Title level={2} style={{ color: '#52c41a', margin: 0 }}>892</Title>
                                <Text type="secondary">{t('adminDashboard.activeListings', 'Active Listings')}</Text>
                              </div>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                              <div style={{ textAlign: 'center', padding: '20px' }}>
                                <Title level={2} style={{ color: '#faad14', margin: 0 }}>156</Title>
                                <Text type="secondary">{t('adminDashboard.pendingInquiries', 'Pending Inquiries')}</Text>
                              </div>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                              <div style={{ textAlign: 'center', padding: '20px' }}>
                                <Title level={2} style={{ color: '#722ed1', margin: 0 }}>¥28.5M</Title>
                                <Text type="secondary">{t('adminDashboard.monthlyRevenue', 'Monthly Revenue')}</Text>
                              </div>
                            </Col>
                          </Row>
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
                            style={{ 
                              borderRadius: 8,
                              background: 'linear-gradient(135deg, #1890ff, #722ed1)',
                              border: 'none',
                              boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)'
                            }}
                          >
                            {t('adminDashboard.addProperty', 'Add Property')}
                          </Button>
                        </Space>
                      }
                    >
                      <Table
                        dataSource={properties}
                        columns={propertyColumns}
                        rowKey="_id"
                        pagination={{
                          pageSize: 10,
                          showSizeChanger: true,
                          showQuickJumper: true,
                          showTotal: (total, range) => t('adminDashboard.propertiesTotal', '{{range0}}-{{range1}} of {{total}} properties', { range0: range[0], range1: range[1], total }),
                        }}
                        scroll={{ x: 1200 }}
                        loading={loading}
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
                        scroll={{ x: 1200 }}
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
                                    <Text code>{user._id || user.id || t('adminDashboard.notAvailable', 'N/A')}</Text>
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
                            <Descriptions column={2} size="small">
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
                            title: 'Actions',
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
                        scroll={{ x: 1200 }}
                        loading={visitRequestsLoading}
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
        width={800}
        centered
      >
        {selectedProperty && (
          <div>
            {/* Property Images */}
            <div style={{ marginBottom: 24 }}>
              <Image.PreviewGroup>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                  {selectedProperty.images.map((image, index) => (
                    <Image
                      key={index}
                      width={120}
                      height={80}
                      src={image}
                      style={{ objectFit: 'cover', borderRadius: 4 }}
                    />
                  ))}
                </div>
              </Image.PreviewGroup>
            </div>

            {/* Property Information */}
            <Descriptions title={t('adminDashboard.propertyInformation', 'Property Information')} bordered column={2}>
              <Descriptions.Item label={t('adminDashboard.title', 'Title')} span={2}>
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
                {selectedProperty.size} sqm
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.status', 'Status')}>
                <Tag color={getPropertyStatusColor(selectedProperty.status)}>
                  {selectedProperty.status.charAt(0).toUpperCase() + selectedProperty.status.slice(1)}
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
            <Descriptions title={t('adminDashboard.companyInformation', 'Company Information')} bordered column={2} style={{ marginTop: 24 }}>
              <Descriptions.Item label={t('adminDashboard.companyName', 'Company Name')}>
                {typeof selectedProperty.company === 'object' && selectedProperty.company !== null
                  ? selectedProperty.company.name
                  : typeof selectedProperty.company === 'string'
                  ? selectedProperty.company
                  : 'SeaHome Net'}
              </Descriptions.Item>
              <Descriptions.Item label={t('adminDashboard.email', 'Email')}>
                {typeof selectedProperty.company === 'object' && selectedProperty.company !== null
                  ? selectedProperty.company.email
                  : 'info@seahome.com'}
              </Descriptions.Item>
            </Descriptions>

            {/* Dates */}
            <Descriptions title={t('adminDashboard.timeline', 'Timeline')} bordered column={2} style={{ marginTop: 24 }}>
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


    </Layout>
  );
};

export default AdminDashboard; 