import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import dayjs, { Dayjs } from 'dayjs';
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
  DatePicker,
  Select,
  Input,
  InputNumber,
  Modal,
  Drawer,
  Timeline,
  Rate,
  Switch,
  Upload,
  message,
  Checkbox,
  Form,
  Mentions,
  Popconfirm,
  Dropdown,
  Menu,
  Calendar,
  Descriptions,
  Image,
  Steps,
  Collapse,
  Empty,
  Skeleton,
  Result,
  notification,
  Popover
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  UserOutlined,
  HomeOutlined,
  MessageOutlined,
  PhoneOutlined,
  MailOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  ShareAltOutlined,
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  ReloadOutlined,
  ExportOutlined,
  ImportOutlined,
  SettingOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  SmileOutlined,
  MehOutlined,
  FrownOutlined,
  StarOutlined,
  StarFilled,
  VideoCameraOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  TrophyOutlined,
  FireOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  TeamOutlined,
  CustomerServiceOutlined,
  FileTextOutlined,
  BellOutlined,
  MenuOutlined,
  HeartOutlined,
  LikeOutlined,
  DislikeOutlined,
  BookOutlined,
  ScheduleOutlined,
  ContactsOutlined,
  GlobalOutlined,
  SafetyCertificateOutlined,
  GiftOutlined,
  CrownOutlined,
  FireFilled,
  RocketOutlined,
  BulbOutlined,
  ExperimentOutlined,
  CompassOutlined,
  FlagOutlined,
  TrophyFilled,
  HeartFilled,
  StarFilled as StarFilledIcon,
  CheckCircleFilled,
  ExclamationCircleFilled,
  ClockCircleFilled,
  InfoCircleOutlined,
  QuestionCircleOutlined,
  WarningOutlined,
  StopOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  SyncOutlined,
  LoadingOutlined,
  CloudUploadOutlined,
  CloudDownloadOutlined,
  LinkOutlined,
  DisconnectOutlined,
  ApiOutlined,
  DatabaseOutlined,
  CloudServerOutlined,
  DesktopOutlined,
  MobileOutlined,
  TabletOutlined,
  LaptopOutlined,
  MonitorOutlined,
  CameraOutlined,
  VideoCameraFilled,
  AudioOutlined,
  SoundOutlined,
  PictureOutlined,
  FileImageOutlined,
  FileZipOutlined,
  FileWordOutlined,
  FilePptOutlined,
  FileUnknownOutlined,
  FileMarkdownOutlined,
  FileAddOutlined,
  FileDoneOutlined,
  FileSyncOutlined,
  FileSearchOutlined,
  FileProtectOutlined,
  FileExclamationOutlined,
  FileTextOutlined as FileTextIcon,
  FilePdfOutlined as FilePdfIcon,
  FileExcelOutlined as FileExcelIcon,
  FileWordOutlined as FileWordIcon,
  FilePptOutlined as FilePptIcon,
  FileUnknownOutlined as FileUnknownIcon,
  FileMarkdownOutlined as FileMarkdownIcon,
  FileAddOutlined as FileAddIcon,
  FileDoneOutlined as FileDoneIcon,
  FileSyncOutlined as FileSyncIcon,
  FileSearchOutlined as FileSearchIcon,
  FileProtectOutlined as FileProtectIcon,
  FileExclamationOutlined as FileExclamationIcon,
  FileTextOutlined as FileTextIcon2,
  FilePdfOutlined as FilePdfIcon2,
  FileExcelOutlined as FileExcelIcon2,
  FileWordOutlined as FileWordIcon2,
  FilePptOutlined as FilePptIcon2,
  FileUnknownOutlined as FileUnknownIcon2,
  FileMarkdownOutlined as FileMarkdownIcon2,
  FileAddOutlined as FileAddIcon2,
  FileDoneOutlined as FileDoneIcon2,
  FileSyncOutlined as FileSyncIcon2,
  FileSearchOutlined as FileSearchIcon2,
  FileProtectOutlined as FileProtectIcon2,
  FileExclamationOutlined as FileExclamationIcon2
} from '@ant-design/icons';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { getAgentDashboardUrl, validateAgentSlug, agentNameToSlug } from '../utils/agentUtils';
import ApplicationTracking from '../components/ApplicationTracking';
import apartmentService from '../services/apartmentService';
import agentPropertyRequestService from '../services/agentPropertyRequestService';
import agentService from '../services/agentService';
import userService from '../services/userService';
import agentApartmentService from '../services/agentApartmentService';
import { API_BASE_URL } from '../config/api';
import notificationService from '../services/notificationService';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';

const { Title, Text, Paragraph } = Typography;
const { Header: AntHeader, Content, Sider } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search, TextArea } = Input;
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Step } = Steps;

const CHART_COLORS = ['#667eea', '#764ba2', '#ff6b6b', '#ffa94d', '#4dabf7', '#38d9a9', '#fab005', '#12b886'];
const COMMUNICATION_STATUS_COLORS: Record<string, string> = {
  sent: '#667eea',
  delivered: '#38d9a9',
  read: '#ffa94d',
  failed: '#ff6b6b'
};

const formatStatusLabel = (status: string | undefined) => {
  if (!status) return 'Unknown';
  return status
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const getMonthBuckets = (count = 6) => {
  const buckets: Array<{ key: string; label: string }> = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const label = date.toLocaleString('default', { month: 'short' });
    buckets.push({ key, label });
  }
  return buckets;
};

interface Property {
  _id: string;
  title: string;
  location: string;
  rent: number;
  deposit: number;
  keyMoney: number;
  layout: string;
  size: number;
  furnished: boolean;
  visaFriendly: boolean;
  petFriendly: boolean;
  noGuarantor: boolean;
  images: string[];
  company: {
    _id: string;
    name: string;
    email: string;
  };
  status: 'available' | 'rented' | 'maintenance' | 'unavailable';
  createdAt: string;
  updatedAt: string;
}

interface Client {
  _id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  visaType: string;
  budget: number;
  preferredLocation: string;
  moveInDate: string;
  status: 'pending' | 'in-progress' | 'done' | 'active' | 'inactive' | 'prospect' | 'client';
  lastContact: string;
  notes: string;
  assignedAgent: string;
  createdAt: string;
  updatedAt: string;
}

interface PropertyRequest {
  _id: string;
  customerId?: string;
  customerUserId?: string;
  customerName: string;
  customerEmail: string;
  rentBudget: string;
  initialCost: string;
  residents: string;
  moveInDate: string;
  layout: string;
  japaneseLevel: string;
  visaType: string;
  city: string;
  stationName?: string;
  numberOfPersons?: string;
  hasChildrenUnder10?: string;
  additionalNotes: string;
  countryCode?: string;
  phoneNumber?: string;
  whatsappAvailable?: boolean;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  assignedAgent: string;
  assignedAgentEmail?: string;
  assignedAgentName?: string;
  agentEmail?: string;
  agentId?: string;
  createdByAgent?: string;
  createdBy?: string;
  createdByEmail?: string;
  createdAt: string;
  updatedAt: string;
  requestType?: 'regular' | 'homepage'; // Track the source of the request
}

interface Communication {
  _id: string;
  type: 'email' | 'phone' | 'meeting' | 'message';
  clientId: string;
  clientName: string;
  subject: string;
  message: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  type: 'follow-up' | 'meeting' | 'property-viewing' | 'documentation' | 'other' | 'event' | 'appointment';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  dueDate: string;
  startTime?: string;
  endTime?: string;
  clientId: string;
  clientName: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyAddress?: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
}

interface AgentStats {
  totalProperties: number;
  activeClients: number;
  pendingRequests: number;
  completedDeals: number;
  monthlyRevenue: number;
  averageResponseTime: number;
  clientSatisfaction: number;
  conversionRate: number;
}

const AGENT_TASKS_STORAGE_KEY = 'seahome_agent_tasks';
const AGENT_CLIENTS_STORAGE_KEY = 'seahome_agent_clients';

const AgentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { agentName } = useParams<{ agentName?: string }>();
  const location = useLocation();
  const { agent, agentLogout, updateAgent, loading: agentLoading } = useAgentAuth();
  const { user } = useAuth();
  
  // Resolve display name: agent context (agent login) or user (main login as agent)
  const agentDisplayName = agent?.name || (user?.role === 'agent' ? user?.name : null) || null;

  // Validate URL matches logged-in agent and redirect if needed
  useEffect(() => {
    if (agentLoading) {
      return;
    }

    if (!agentDisplayName) {
      return;
    }

    const currentPath = location.pathname;
    
    // Legacy route (no agentName in URL) -> redirect to agent-specific URL
    if (!agentName && (currentPath === '/agent-dashboard' || currentPath.startsWith('/agent-dashboard/'))) {
      const slug = agentNameToSlug(agentDisplayName);
      if (slug) {
        const subRoute = currentPath.replace('/agent-dashboard', '');
        const correctUrl = `/${slug}/agent-dashboard${subRoute}`;
        console.log('🔄 Redirecting from legacy route:', currentPath, '→', correctUrl);
        navigate(correctUrl, { replace: true });
      }
      return;
    }
    
    // If agentName in URL, validate it matches logged-in agent
    if (agentName && !validateAgentSlug(agentName, agentDisplayName)) {
      const slug = agentNameToSlug(agentDisplayName);
      if (slug) {
        const subRoute = currentPath.replace(`/${agentName}/agent-dashboard`, '');
        const correctUrl = `/${slug}/agent-dashboard${subRoute}`;
        console.log('🔄 Redirecting to correct agent URL:', currentPath, '→', correctUrl);
        navigate(correctUrl, { replace: true });
      }
    }
  }, [agentDisplayName, agentName, navigate, location.pathname, agentLoading]);
  
  // State management
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDateRange, setSelectedDateRange] = useState<[string, string]>(['2024-01-01', '2024-12-31']);
  const [isMobile, setIsMobile] = useState(false);
  
  // Ref to track recently created clients (to prevent them from being cleared)
  const recentlyCreatedClientsRef = useRef<Set<string>>(new Set());
  
  // Data states
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertySearchTerm, setPropertySearchTerm] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  const [agents, setAgents] = useState<any[]>([]);
  const [propertyRequests, setPropertyRequests] = useState<PropertyRequest[]>([]);
  const [propertyRequestSearchTerm, setPropertyRequestSearchTerm] = useState('');
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [agentStats, setAgentStats] = useState<AgentStats>({
    totalProperties: 0,
    activeClients: 0,
    pendingRequests: 0,
    completedDeals: 0,
    monthlyRevenue: 0,
    averageResponseTime: 0,
    clientSatisfaction: 0,
    conversionRate: 0
  });
  
  // Modal states
  const [clientModalVisible, setClientModalVisible] = useState(false);
  const [clientViewModalVisible, setClientViewModalVisible] = useState(false);
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [communicationModalVisible, setCommunicationModalVisible] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<PropertyRequest | null>(null);
  const [requestDetailVisible, setRequestDetailVisible] = useState(false);
  const [loadingPropertyRequests, setLoadingPropertyRequests] = useState(false);
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [propertyRequestModalVisible, setPropertyRequestModalVisible] = useState(false);
  const [propertyRequestForm] = Form.useForm();
  const [submittingPropertyRequest, setSubmittingPropertyRequest] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileForm] = Form.useForm();
  const [updatingProfile, setUpdatingProfile] = useState(false);
  
  // Notification states
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationPopoverVisible, setNotificationPopoverVisible] = useState(false);
  const [notificationPage, setNotificationPage] = useState(1);
  const [notificationLimit] = useState(20);
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [settingsDrawerVisible, setSettingsDrawerVisible] = useState(false);
  const [settingsForm] = Form.useForm();
  const [preferencesForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [savingSettings, setSavingSettings] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Initialize profile image from agent or user
  useEffect(() => {
    if (agent?.avatar) {
      // Check if avatar is a URL (starts with http) or base64 (starts with data:)
      // If it's just a single character, it's likely a fallback initial
      if (agent.avatar.startsWith('http') || agent.avatar.startsWith('data:') || agent.avatar.length > 1) {
        setProfileImage(agent.avatar);
      }
    } else if (user?.avatar) {
      setProfileImage(user.avatar);
    }
  }, [agent, user]);
  
  const monthBuckets = useMemo(() => getMonthBuckets(6), []);

  const filteredProperties = useMemo(() => {
    if (!propertySearchTerm) return properties;
    const term = propertySearchTerm.toLowerCase();
    return properties.filter(property => {
      const titleMatches = property.title?.toLowerCase().includes(term);
      const locationMatches = property.location?.toLowerCase().includes(term);
      const layoutMatches = property.layout?.toLowerCase().includes(term);
      const statusMatches = property.status?.toLowerCase().includes(term);
      return titleMatches || locationMatches || layoutMatches || statusMatches;
    });
  }, [properties, propertySearchTerm]);

  const filteredClients = useMemo(() => {
    if (!clientSearchTerm) return clients;
    const term = clientSearchTerm.toLowerCase();
    return clients.filter((client: any) => {
      const haystack = [
        client?.name,
        client?.email,
        client?.phone,
        client?.visaType,
        client?.clientStatus,
        client?.status
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [clients, clientSearchTerm]);

  const filteredPropertyRequests = useMemo(() => {
    if (!propertyRequestSearchTerm) return propertyRequests;
    const term = propertyRequestSearchTerm.toLowerCase();
    return propertyRequests.filter((r: any) => {
      const haystack = [
        r?.customerName,
        r?.customerEmail,
        r?.city,
        r?.stationName,
        r?.status,
        r?.rentBudget,
        r?.initialCost
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [propertyRequests, propertyRequestSearchTerm]);

  const performanceTrendData = useMemo(() => {
    const baseMap = monthBuckets.reduce<Record<string, { name: string; properties: number; requests: number; clients: number }>>((acc, bucket) => {
      acc[bucket.key] = { name: bucket.label, properties: 0, requests: 0, clients: 0 };
      return acc;
    }, {});

    const getKey = (dateString?: string) => {
      if (!dateString) return null;
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return null;
      return `${date.getFullYear()}-${date.getMonth()}`;
    };

    properties.forEach(property => {
      const key = getKey(property.createdAt);
      if (key && baseMap[key]) {
        baseMap[key].properties += 1;
      }
    });

    propertyRequests.forEach(request => {
      const key = getKey(request.createdAt);
      if (key && baseMap[key]) {
        baseMap[key].requests += 1;
      }
    });

    clients.forEach(client => {
      const key = getKey(client.createdAt);
      if (key && baseMap[key]) {
        baseMap[key].clients += 1;
      }
    });

    return monthBuckets.map(bucket => baseMap[bucket.key]);
  }, [properties, propertyRequests, clients, monthBuckets]);

  const clientDistributionData = useMemo(() => {
    if (!clients.length) {
      return [{ name: 'No Clients', value: 1 }];
    }
    const counts: Record<string, number> = {};
    clients.forEach(client => {
      const label = formatStatusLabel(client.status);
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [clients]);

  const propertyPerformanceData = useMemo(() => {
    if (!properties.length) {
      return [{ status: 'No Properties', properties: 0 }];
    }
    const counts: Record<string, number> = {};
    properties.forEach(property => {
      const label = formatStatusLabel(property.status);
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, properties: count }));
  }, [properties]);

  const communicationAnalyticsData = useMemo(() => {
    const statusKeys = ['sent', 'delivered', 'read', 'failed'];
    const baseMap = monthBuckets.reduce<Record<string, any>>((acc, bucket) => {
      acc[bucket.key] = { name: bucket.label };
      statusKeys.forEach(status => {
        acc[bucket.key][status] = 0;
      });
      return acc;
    }, {});

    const getKey = (dateString?: string) => {
      if (!dateString) return null;
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return null;
      return `${date.getFullYear()}-${date.getMonth()}`;
    };

    communications.forEach(communication => {
      const key = getKey(communication.createdAt);
      if (key && baseMap[key]) {
        const status = communication.status?.toLowerCase();
        if (statusKeys.includes(status)) {
          baseMap[key][status] += 1;
        }
      }
    });

    return monthBuckets.map(bucket => baseMap[bucket.key]);
  }, [communications, monthBuckets]);

  // Compute core dashboard stats from real loaded data (clients/requests/properties).
  // This avoids placeholder "0" and prevents NaN% when API shapes differ.
  const computedAgentStats = useMemo(() => {
    const totalProperties = Array.isArray(properties) ? properties.length : 0;
    const activeClients = Array.isArray(clients) ? clients.length : 0;

    const requests = Array.isArray(propertyRequests) ? propertyRequests : [];
    const pendingRequests = requests.filter(r => r?.status === 'pending' || r?.status === 'in-progress').length;
    const completedDeals = requests.filter(r => r?.status === 'completed').length;
    const totalRequests = requests.length;

    const conversionRate = totalRequests > 0 ? completedDeals / totalRequests : 0;

    return {
      totalProperties,
      activeClients,
      pendingRequests,
      completedDeals,
      conversionRate
    };
  }, [properties, clients, propertyRequests]);

  // Keep agentStats state in sync with computed data (without causing render loops).
  useEffect(() => {
    setAgentStats(prev => {
      const next: AgentStats = {
        ...prev,
        ...computedAgentStats
      };

      const unchanged =
        prev.totalProperties === next.totalProperties &&
        prev.activeClients === next.activeClients &&
        prev.pendingRequests === next.pendingRequests &&
        prev.completedDeals === next.completedDeals &&
        prev.conversionRate === next.conversionRate;

      return unchanged ? prev : next;
    });
  }, [computedAgentStats]);

  const recentActivities = useMemo(() => {
    type ActivityItem = {
      key: string;
      title: string;
      details?: string;
      timestamp?: string;
      icon: React.ReactNode;
    };

    const items: ActivityItem[] = [];

    const safeDate = (value?: string) => {
      if (!value) return null;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    };

    (propertyRequests || []).forEach((r) => {
      const date = safeDate(r.updatedAt || r.createdAt);
      if (!date) return;
      items.push({
        key: `request-${r._id}`,
        title: `Property request ${formatStatusLabel(r.status)}`,
        details: `Client: ${r.customerName}${r.city ? ` • ${r.city}` : ''}`,
        timestamp: date.toISOString(),
        icon: <HomeOutlined style={{ color: r.status === 'completed' ? '#52c41a' : '#faad14' }} />
      });
    });

    (communications || []).forEach((c) => {
      const date = safeDate(c.sentAt || c.createdAt);
      if (!date) return;
      items.push({
        key: `comm-${c._id}`,
        title: `Communication ${formatStatusLabel(c.status)}`,
        details: `Client: ${c.clientName} • Type: ${formatStatusLabel(c.type)}`,
        timestamp: date.toISOString(),
        icon: <MessageOutlined style={{ color: '#1890ff' }} />
      });
    });

    (tasks || []).forEach((t) => {
      const date = safeDate(t.updatedAt || t.createdAt || t.dueDate);
      if (!date) return;
      items.push({
        key: `task-${t._id}`,
        title: `Task ${formatStatusLabel(t.status)}: ${t.title}`,
        details: t.clientName ? `Client: ${t.clientName}` : undefined,
        timestamp: date.toISOString(),
        icon: <CheckCircleOutlined style={{ color: t.status === 'completed' ? '#52c41a' : '#faad14' }} />
      });
    });

    return items
      .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
      .slice(0, 5);
  }, [propertyRequests, communications, tasks]);

  // Form states
  const [clientForm] = Form.useForm();
  const [taskForm] = Form.useForm();
  const [communicationForm] = Form.useForm();
  const assignedTaskUsers = Form.useWatch('assignedUsers', taskForm) || [];

  const handleTaskAssigneesChange = (values: string[]) => {
    if (values.length > 20) {
      message.warning('You can assign up to 20 users per task');
      taskForm.setFieldsValue({ assignedUsers: values.slice(0, 20) });
      return;
    }
    taskForm.setFieldsValue({ assignedUsers: values });
  };

  const loadStoredTasks = (): Task[] => {
    try {
      const stored = localStorage.getItem(AGENT_TASKS_STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Unable to parse stored agent tasks:', error);
      return [];
    }
  };

  const persistTasks = (nextTasks: Task[]) => {
    try {
      localStorage.setItem(AGENT_TASKS_STORAGE_KEY, JSON.stringify(nextTasks));
      window.dispatchEvent(new Event('agentTasksUpdated'));
    } catch (error) {
      console.error('Unable to persist agent tasks:', error);
    }
  };

  // Handle window resize for responsive design
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Load data on component mount and when agent changes (after login)
  useEffect(() => {
    // Only load data if agent is available
    // Add a small delay to ensure agent context is fully initialized
    if (agent || user) {
      console.log('🔄 Loading dashboard data for agent:', { 
        agentId: agent?.id || agent?.agentId, 
        userId: user?._id || user?.id,
        hasAgent: !!agent,
        hasUser: !!user 
      });
      
      // Use setTimeout to ensure state is stable before loading
      const loadTimer = setTimeout(() => {
        loadDashboardData();
        fetchNotifications();
      }, 100);
      
      return () => clearTimeout(loadTimer);
    } else {
      console.log('⏳ Waiting for agent/user to be available...');
    }
  }, [agent, user]);

  // Fetch notifications from backend API
  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const response = await notificationService.getNotifications(
        undefined, // status - undefined means get all (read and unread)
        undefined, // type - undefined means get all types
        notificationPage,
        notificationLimit
      );
      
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
          relatedCommunicationId: notif.relatedCommunicationId,
          metadata: notif.metadata,
          link: notif.type === 'property_request' 
            ? (agent?.name ? getAgentDashboardUrl(agent.name) + '#property-requests' : '/agent-dashboard#property-requests')
            : notif.type === 'communication'
            ? (agent?.name ? getAgentDashboardUrl(agent.name) + '#communications' : '/agent-dashboard#communications')
            : (agent?.name ? getAgentDashboardUrl(agent.name) : '/agent-dashboard')
        }));
        
        setNotifications(transformedNotifications);
      } else {
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Set up real-time polling for notifications (every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, [notificationPage, notificationLimit]);

  // Load clients from localStorage on mount
  useEffect(() => {
    try {
      const storedClients = localStorage.getItem(AGENT_CLIENTS_STORAGE_KEY);
      if (storedClients) {
        const parsedClients = JSON.parse(storedClients);
        if (Array.isArray(parsedClients) && parsedClients.length > 0) {
          // Filter out any clients that might have been deleted
          // We'll verify against API when it loads
          console.log(`💾 Loaded ${parsedClients.length} clients from localStorage`);
          setClients(parsedClients);
        }
      }
    } catch (error) {
      console.error('Error loading clients from localStorage:', error);
    }
  }, []);

  // Save clients to localStorage whenever they change
  useEffect(() => {
    if (clients.length > 0) {
      try {
        localStorage.setItem(AGENT_CLIENTS_STORAGE_KEY, JSON.stringify(clients));
        console.log(`💾 Saved ${clients.length} clients to localStorage`);
      } catch (error) {
        console.error('Error saving clients to localStorage:', error);
      }
    }
  }, [clients]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load agent stats (handle 404 gracefully)
      const statsResponse = await agentService.getAgentStats();
      if (statsResponse.success && statsResponse.data) {
        setAgentStats(statsResponse.data);
      } else {
        // Set default stats if endpoint doesn't exist
        console.log('Agent stats endpoint not available, using defaults');
      }

      // Load agent clients first (needed for filtering property requests)
      try {
        const currentAgentId = agent?.id || agent?.agentId || user?._id || user?.id;
        console.log('📡 Fetching clients from API...', {
          apiUrl: `${API_BASE_URL}/agent/clients`,
          hasAgentToken: !!localStorage.getItem('seahome_agent_token'),
          hasRegularToken: !!localStorage.getItem('seahome_token'),
          agentId: currentAgentId,
          agentObject: agent ? { id: agent.id, agentId: agent.agentId } : null,
          userObject: user ? { _id: user._id, id: user.id || user._id } : null
        });
        
        const clientsResponse = await agentService.getAgentClients();
        
        console.log('📡 API Response:', {
          success: clientsResponse.success,
          clientCount: clientsResponse.data?.length || 0,
          message: clientsResponse.message
        });
        
        if (clientsResponse.success) {
          const clientsData = clientsResponse.data || [];
          console.log(`✅ Loaded ${clientsData.length} clients from API`);
          
          // CRITICAL: If API returns 0 clients but we have local clients, preserve local clients
          // This prevents clearing clients when API hasn't indexed them yet
          setClients(prevClients => {
            // Load from localStorage as fallback if prevClients is empty (after refresh)
            let localClients = prevClients;
            if (localClients.length === 0) {
              try {
                const storedClients = localStorage.getItem(AGENT_CLIENTS_STORAGE_KEY);
                if (storedClients) {
                  const parsedClients = JSON.parse(storedClients);
                  if (Array.isArray(parsedClients) && parsedClients.length > 0) {
                    console.log(`💾 Restored ${parsedClients.length} clients from localStorage after refresh`);
                    localClients = parsedClients;
                  }
                }
              } catch (error) {
                console.error('Error loading clients from localStorage:', error);
              }
            }
            
            // If API returns 0 and we have local clients, keep local clients
            if (clientsData.length === 0 && localClients.length > 0) {
              console.log(`🛡️ API returned 0 clients but we have ${localClients.length} local clients - preserving local clients`);
              return localClients;
            }
            
            // Create a map of API clients by ID and email for quick lookup
            const apiClientMap = new Map();
            clientsData.forEach(client => {
              if (client._id) apiClientMap.set(client._id, client);
              if (client.email) apiClientMap.set(client.email, client);
            });
            
            // Start with API clients (these are the source of truth from database)
            // API already filters out deleted users (deletedAt: null)
            const merged = [...clientsData];
            
            // Filter out deleted clients from local storage
            // If a client exists in API, use API data (which excludes deleted users)
            // If a client doesn't exist in API but is in localStorage, check if it was recently created
            const activeLocalClients = localClients.filter(localClient => {
              const existsInApi = apiClientMap.has(localClient._id) || 
                                 apiClientMap.has(localClient.email);
              
              // If client exists in API, it's active (API filters deletedAt: null)
              if (existsInApi) {
                return false; // Don't add, API already has it
              }
              
              // If client doesn't exist in API, only preserve if recently created
              const isRecentlyCreated = (localClient._id && recentlyCreatedClientsRef.current.has(localClient._id)) ||
                                       (localClient.email && recentlyCreatedClientsRef.current.has(localClient.email));
              
              // If not recently created and not in API, it was likely deleted
              if (!isRecentlyCreated) {
                console.log(`🗑️ Removing deleted client from local storage: ${localClient.name} (${localClient.email})`);
                return false;
              }
              
              return true; // Keep recently created clients
            });
            
            // Clean up localStorage to remove deleted clients
            if (activeLocalClients.length !== localClients.length) {
              try {
                localStorage.setItem(AGENT_CLIENTS_STORAGE_KEY, JSON.stringify(activeLocalClients));
                console.log(`💾 Cleaned up localStorage: Removed ${localClients.length - activeLocalClients.length} deleted clients`);
              } catch (error) {
                console.error('Error cleaning up localStorage:', error);
              }
            }
            
            // Add active local clients that aren't in API (recently created)
            activeLocalClients.forEach(localClient => {
              if (localClient._id || localClient.email) {
                console.log(`🛡️ Preserving recently created client: ${localClient.name} (${localClient.email})`);
                merged.push(localClient);
              }
            });
            
            // Remove duplicates based on _id or email
            const uniqueClients = merged.filter((client, index, self) => 
              index === self.findIndex(c => 
                (c._id && client._id && c._id === client._id) || 
                (c.email && client.email && c.email === client.email)
              )
            );
            
            // Final filter: Remove any clients that might have deletedAt field set
            // (though API should already filter these, this is a safety check)
            const activeClients = uniqueClients.filter(client => {
              // If client has deletedAt field and it's not null, exclude it
              if ((client as any).deletedAt) {
                console.log(`🗑️ Filtering out deleted client: ${client.name} (${client.email})`);
                return false;
              }
              return true;
            });
            
            console.log(`✅ Merged: ${localClients.length} local + ${clientsData.length} API = ${activeClients.length} total active clients`);
            return activeClients;
          });
          
          // Log client details for debugging
          if (clientsData.length > 0) {
            console.log('📋 Client details:', clientsData.map(c => ({ 
              id: c._id, 
              name: c.name, 
              email: c.email 
            })));
          }
        } else {
          console.warn('⚠️ Failed to load clients:', clientsResponse.message);
          console.warn('⚠️ Response details:', clientsResponse);
          
          // Only preserve existing clients if we have them AND the API failed
          // This prevents clearing the list when API returns errors during active session
          setClients(prevClients => {
            if (prevClients.length > 0) {
              console.log(`🛡️ Preserving ${prevClients.length} existing clients despite API failure`);
              return prevClients;
            }
            // If no existing clients, clear the list (fresh load after login)
            console.log('⚠️ No existing clients to preserve, clearing list');
            return [];
          });
        }
      } catch (error: any) {
        console.error('❌ Error loading clients:', error);
        console.error('❌ Error details:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
          stack: error.stack
        });
        
        // Only preserve existing clients if we have them AND the API throws errors
        // This prevents clearing the list when API throws errors during active session
        setClients(prevClients => {
          if (prevClients.length > 0) {
            console.log(`🛡️ Preserving ${prevClients.length} existing clients despite API error:`, error.message || error);
            return prevClients;
          }
          // If no existing clients, clear the list (fresh load after login)
          console.log('⚠️ No existing clients to preserve, clearing list');
          return [];
        });
      }

      // Load all agents, admins, and users (excluding companies)
      try {
        // Fetch all users and filter by role
        const allUsersResponse = await userService.getAllUsers();
        if (allUsersResponse.success && allUsersResponse.data) {
          // Filter to only include agents, admins, and users - exclude companies
          const allUsers = allUsersResponse.data || [];
          const filteredUsers = allUsers.filter((user: any) => {
            const role = user.role || '';
            // Only include agents, admins, and users - exclude companies
            return role === 'agent' || role === 'admin' || role === 'user';
          });
          console.log(`✅ Loaded ${filteredUsers.length} users (agents/admins/users) from API (filtered out ${allUsers.length - filteredUsers.length} companies)`);
          setAgents(filteredUsers);
        } else {
          // Fallback to getAgents if getAllUsers fails
          const agentsResponse = await userService.getAgents();
          if (agentsResponse.success && agentsResponse.data) {
            // Filter out companies
            const allUsers = agentsResponse.data || [];
            const filteredUsers = allUsers.filter((user: any) => {
              const role = user.role || '';
              return role === 'agent' || role === 'admin' || role === 'user';
            });
            console.log(`✅ Loaded ${filteredUsers.length} users from agents endpoint (filtered out companies)`);
            setAgents(filteredUsers);
          } else {
            console.warn('⚠️ Failed to load users:', agentsResponse.message);
            setAgents([]);
          }
        }
      } catch (error: any) {
        console.error('❌ Error loading users:', error);
        setAgents([]);
      }

      // Load property requests scoped to this agent
      try {
        const agentPropertyRequestsResponse = await agentPropertyRequestService.getAllPropertyRequests();

        if (agentPropertyRequestsResponse.success && agentPropertyRequestsResponse.data) {
          // Ensure data structure is correct
          const data = agentPropertyRequestsResponse.data;
          const propertyRequestsArray = Array.isArray(data.propertyRequests) ? data.propertyRequests : [];
          const homepagePropertyRequestsArray = Array.isArray(data.homepagePropertyRequests) ? data.homepagePropertyRequests : [];
          
          const regularRequests = propertyRequestsArray.map((req: PropertyRequest) => ({
            ...req,
            requestType: 'regular' as const
          }));
          const homepageRequests = homepagePropertyRequestsArray.map((req: PropertyRequest) => ({
            ...req,
            requestType: 'homepage' as const
          }));
          const combinedRequests = [...regularRequests, ...homepageRequests];
          console.log('📋 Agent scoped property requests:', combinedRequests.length);
          setPropertyRequests(combinedRequests);
        } else {
          console.warn('⚠️ Unable to load agent property requests:', agentPropertyRequestsResponse.message);
          setPropertyRequests([]);
        }
      } catch (error: any) {
        console.error('Error loading property requests:', error);
        // If data is not in expected format, try to handle it
        if (error?.data && Array.isArray(error.data)) {
          setPropertyRequests(error.data);
        } else {
          setPropertyRequests([]);
        }
      }

      // Load agent tasks (handle 404 gracefully)
      const storedTasks = loadStoredTasks();
      try {
      const tasksResponse = await agentService.getAgentTasks();
        if (tasksResponse.success && tasksResponse.data?.length) {
        setTasks(tasksResponse.data || []);
      } else {
          console.log('Agent tasks endpoint not available, using local tasks');
          setTasks(storedTasks);
        }
      } catch (error) {
        console.warn('Unable to fetch agent tasks from API, using local fallback');
        setTasks(storedTasks);
      }

      // Load agent communications (handle 404 gracefully)
      const communicationsResponse = await agentService.getAgentCommunications();
      if (communicationsResponse.success && communicationsResponse.data) {
        setCommunications(communicationsResponse.data || []);
      } else {
        // Set empty array if endpoint doesn't exist
        console.log('Agent communications endpoint not available');
        setCommunications([]);
      }

      // Load properties
      const propertiesResponse = await agentApartmentService.getAllApartmentsForAgent();
      if (propertiesResponse.success) {
        setProperties(propertiesResponse.data || []);
      }

      // Load applications for tracking
      const clientsResponse = await agentService.getAgentClients();
      if (clientsResponse.success && clientsResponse.data) {
        const allApplications: any[] = [];
        for (const client of clientsResponse.data) {
          try {
            // Use the /apartment-applications endpoint and filter by user
            // The endpoint doesn't support /user/:userId, so we fetch all and filter
            const response = await fetch(`${API_BASE_URL}/apartment-applications`, {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('seahome_token')}`,
                'Content-Type': 'application/json'
              }
            });
            if (response.ok) {
              const data = await response.json();
              if (data.success && data.data) {
                const applications = Array.isArray(data.data) ? data.data : [data.data];
                // Filter applications for this specific client
                const clientApplications = applications.filter((app: any) => {
                  const appUserId = app.user?._id || app.user || app.userId;
                  return appUserId && appUserId.toString() === client._id.toString();
                });
                if (clientApplications.length > 0) {
                  allApplications.push(...clientApplications);
                }
              }
            } else {
              // Log detailed error information for debugging
              const errorText = await response.text().catch(() => 'No error details');
              console.error(`❌ Failed to fetch applications for client ${client._id}:`, {
                status: response.status,
                statusText: response.statusText,
                url: `${API_BASE_URL}/apartment-applications`,
                error: errorText
              });
            }
          } catch (error: any) {
            // Log detailed error information for debugging
            console.error(`❌ Error loading applications for client ${client._id}:`, {
              message: error.message,
              stack: error.stack,
              url: `${API_BASE_URL}/apartment-applications`,
              clientId: client._id,
              clientName: client.name,
              clientEmail: client.email
            });
          }
        }
        setApplications(allApplications);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Don't show error message for missing endpoints
    } finally {
      setLoading(false);
    }
  };



  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'blue';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in-progress': return 'blue';
      case 'pending': return 'orange';
      case 'cancelled': return 'red';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'done': return <CheckCircleOutlined />;
      case 'in-progress': return <ClockCircleOutlined />;
      case 'pending': return <ExclamationCircleOutlined />;
      case 'cancelled': return <StopOutlined />;
      case 'active': return <CheckCircleOutlined />;
      default: return <InfoCircleOutlined />;
    }
  };

  // Handle viewing property request details
  const handleViewRequest = (request: PropertyRequest) => {
    setSelectedRequest(request);
    setRequestDetailVisible(true);
  };

  // Handle notification click
  const handleNotificationClick = async (notif: any) => {
    // Mark as read if unread
    if (notif.unread) {
      try {
        await notificationService.markAsRead(notif.id);
        // Update local state
        setNotifications(prev => 
          prev.map(n => n.id === notif.id ? { ...n, unread: false, status: 'read' } : n)
        );
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }

    // Navigate to relevant section
    if (notif.link) {
      setNotificationPopoverVisible(false);
      if (notif.link.includes('#')) {
        const [path, hash] = notif.link.split('#');
        navigate(path);
        setTimeout(() => {
          setActiveTab(hash);
        }, 100);
      } else {
        navigate(notif.link);
      }
    }
  };

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, unread: false, status: 'read' })));
      message.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      message.error('Failed to mark all notifications as read');
    }
  };

  // Handle getting business (claiming a customer)
  const handleGetBusiness = async (request: PropertyRequest) => {
    try {
      const response = await agentPropertyRequestService.assignAgentToPropertyRequest(
        request._id,
        agent?.id || '',
        agent?.name || ''
      );

      if (response.success) {
        message.success('Successfully claimed this business! You can now chat with the customer.');
        // Refresh the property requests list
        loadDashboardData();
      } else {
        message.error('Failed to claim business. Please try again.');
      }
    } catch (error) {
      console.error('Error claiming business:', error);
      message.error('An error occurred while claiming the business.');
    }
  };

  // Handle starting chat with customer
  const handleStartChat = (request: PropertyRequest) => {
    // Store customer info for ChatSpot
    const customerInfo = {
      customerId: request._id,
      customerName: request.customerName,
      customerEmail: request.customerEmail,
      agentId: agent?.id,
      agentName: agent?.name,
      requestType: 'property_request'
    };
    
    localStorage.setItem('chatspot_customer_info', JSON.stringify(customerInfo));
    
    // Navigate to ChatSpot
    navigate('/ChatSpot');
  };

  // Handle removing property request
  const handleRemovePropertyRequest = async (request: PropertyRequest) => {
    try {
      setLoading(true);
      const response = await agentPropertyRequestService.deletePropertyRequest(request._id);
      if (response.success) {
        message.success(response.message || 'Property request removed successfully');
        loadDashboardData();
      } else {
        message.error(response.message || 'Failed to remove property request');
      }
    } catch (error: any) {
      console.error('Error removing property request:', error);
      message.error(error.response?.data?.message || error.message || 'Failed to remove property request');
    } finally {
      setLoading(false);
    }
  };

  // Parser function for currency input
  const currencyParser = (value: string | undefined): number => {
    if (!value) return 0;
    const parsed = value.replace(/¥\s?|(,*)/g, '');
    return parsed ? Number(parsed) : 0;
  };

  // Handle creating property request for a customer
  const handleCreatePropertyRequest = async (values: any) => {
    try {
      setSubmittingPropertyRequest(true);
      
      // Find the selected client
      const selectedClient = clients.find(c => c._id === values.customerId);
      if (!selectedClient) {
        message.error('Please select a customer');
        return;
      }

      // Map residents value to backend format
      let residentsValue = values.residents || '';
      if (residentsValue === 'with family') {
        residentsValue = 'family';
      } else if (residentsValue === 'with friends') {
        residentsValue = 'friends';
      }

      // Map japaneseLevel to backend format
      const japaneseLevelMap: { [key: string]: string } = {
        'None': 'none',
        'Beginner': 'basic',
        'Intermediate': 'conversational',
        'Advanced': 'fluent',
        'Native': 'native'
      };
      const japaneseLevelValue = values.japaneseLevel ? (japaneseLevelMap[values.japaneseLevel] || values.japaneseLevel.toLowerCase()) : '';

      // Map numberOfPersons to backend enum format
      let numberOfPersonsValue = '';
      if (values.numberOfPersons) {
        const num = Number(values.numberOfPersons);
        if (num >= 6) {
          numberOfPersonsValue = '6+';
        } else if (num >= 2 && num <= 5) {
          numberOfPersonsValue = String(num);
        } else {
          numberOfPersonsValue = '2'; // default
        }
      }

      // Prepare request data matching backend expectations
      const requestData: any = {
        customerId: selectedClient._id,
        customerName: selectedClient.name,
        customerEmail: selectedClient.email,
        customerUserId: selectedClient._id, // This identifies it as agent-submitted
        city: values.city || '',
        stationName: values.stationName || '',
        rentBudget: values.rentBudget ? String(values.rentBudget) : '',
        initialCost: values.initialCost ? String(values.initialCost) : '',
        residents: residentsValue,
        moveInDate: values.moveInDate ? dayjs(values.moveInDate).format('YYYY-MM-DD') : '',
        layout: values.layout || '',
        japaneseLevel: japaneseLevelValue,
        visaType: values.visaType || '',
        additionalNotes: values.additionalNotes || ''
      };

      // Add numberOfPersons if residents is family or friends
      if ((residentsValue === 'family' || residentsValue === 'friends') && numberOfPersonsValue) {
        requestData.numberOfPersons = numberOfPersonsValue;
      }

      // Add hasChildrenUnder10 if residents is couple (from form field)
      if (residentsValue === 'couple' && values.hasChildrenUnder10) {
        requestData.hasChildrenUnder10 = values.hasChildrenUnder10;
      }

      // Add hasChildrenUnder10 if residents is family (required by backend)
      if (residentsValue === 'family') {
        requestData.hasChildrenUnder10 = values.hasChildrenUnder10 || 'no'; // Use form value or default to 'no'
      }

      console.log('📋 Creating property request for customer:', requestData);

      const response = await agentPropertyRequestService.createPropertyRequest(requestData);

      if (response.success) {
        message.success('Property request created successfully');
        propertyRequestForm.resetFields();
        setPropertyRequestModalVisible(false);
        loadDashboardData();
      } else {
        message.error(response.message || 'Failed to create property request');
      }
    } catch (error: any) {
      console.error('Error creating property request:', error);
      message.error(error.response?.data?.message || error.message || 'Failed to create property request');
    } finally {
      setSubmittingPropertyRequest(false);
    }
  };

  const handleAddTask = async (values: {
    title: string;
    description?: string;
    type?: Task['type'];
    priority?: Task['priority'];
    dueDate?: Dayjs;
  }) => {
    try {
      setTaskSubmitting(true);
      const dueDateISO = values.dueDate ? values.dueDate.toISOString() : new Date().toISOString();

      const generatedId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const newTask: Task = {
        _id: generatedId,
        title: values.title,
        description: values.description || '',
        type: (values.type as Task['type']) || 'other',
        priority: (values.priority as Task['priority']) || 'medium',
        status: 'pending',
        dueDate: dueDateISO,
        clientId: '',
        clientName: '',
        propertyId: undefined,
        propertyTitle: undefined,
        assignedTo: agent?.id || user?._id || user?.id || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedTasks = [newTask, ...loadStoredTasks()];
      persistTasks(updatedTasks);
      setTasks(updatedTasks);

      Modal.success({
        title: 'Task Added',
        content: 'The new task has been saved and forwarded to the admin dashboard.',
      });

      taskForm.resetFields();
      setTaskModalVisible(false);
    } catch (error) {
      console.error('Error adding task:', error);
      message.error('Failed to add task. Please try again.');
    } finally {
      setTaskSubmitting(false);
    }
  };

  // Property columns
  const propertyColumns: ColumnsType<Property> = [
    {
      title: 'Property',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Property) => (
        <div>
          <Text strong>{text}</Text>
          <br />
          <Text type="secondary">{record.location}</Text>
        </div>
      )
    },
    {
      title: 'Rent',
      dataIndex: 'rent',
      key: 'rent',
      render: (rent: number) => `¥${rent.toLocaleString()}/month`
    },
    {
      title: 'Layout',
      dataIndex: 'layout',
      key: 'layout'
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
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Property) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => navigate(`/property/${record._id}`)}
          >
            View
          </Button>
        </Space>
      )
    }
  ];

  // Property Request columns
  const propertyRequestColumns: ColumnsType<PropertyRequest> = [
    {
      title: 'Customer',
      key: 'customer',
      render: (_, record: PropertyRequest) => (
        <div>
          <Text strong>{record.customerName || 'N/A'}</Text>
          <br />
          <Text type="secondary">{record.customerEmail || 'N/A'}</Text>
        </div>
      )
    },
    {
      title: 'Requirements',
      key: 'requirements',
      render: (_, record: PropertyRequest) => (
        <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
          <div><EnvironmentOutlined /> <strong>Area/City:</strong> {record.city || 'N/A'}</div>
          {record.stationName && (
            <div><EnvironmentOutlined /> <strong>Stations:</strong> {record.stationName}</div>
          )}
          <div><DollarOutlined /> <strong>Rent Budget:</strong> ¥{record.rentBudget || '0'}</div>
          {record.initialCost && (
            <div><DollarOutlined /> <strong>Initial Cost:</strong> ¥{record.initialCost}</div>
          )}
          <div><strong>Residents:</strong> {record.residents || 'N/A'}</div>
          {record.residents === 'alone' ? (
            <div><strong>Persons:</strong> 1</div>
          ) : (record.residents === 'family' || record.residents === 'friends') && record.numberOfPersons ? (
            <div><strong>Persons:</strong> {record.numberOfPersons}</div>
          ) : record.residents === 'couple' ? (
            <div><strong>Persons:</strong> 2</div>
          ) : null}
          {record.moveInDate && (
            <div><CalendarOutlined /> <strong>Move-in Date:</strong> {new Date(record.moveInDate).toLocaleDateString()}</div>
          )}
          {record.layout && (
            <div><strong>Layout:</strong> {record.layout}</div>
          )}
          {record.japaneseLevel && (
            <div><strong>Japanese Level:</strong> {record.japaneseLevel}</div>
          )}
          {record.visaType && (
            <div><strong>Visa Type:</strong> {record.visaType}</div>
          )}
        </div>
      )
    },
    {
      title: 'Move-in Date',
      dataIndex: 'moveInDate',
      key: 'moveInDate',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : 'N/A'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: PropertyRequest) => (
        <Space>
          <Tag color={
            status === 'pending' ? 'blue' : 
            status === 'in-progress' ? 'orange' : 
            status === 'completed' ? 'green' : 'red'
          }>
            {status ? status.replace('-', ' ').charAt(0).toUpperCase() + status.slice(1) : 'Pending'}
          </Tag>
          {record.assignedAgent && (
            <Tag color="green">Assigned</Tag>
          )}
        </Space>
      )
    },
    {
      title: 'Request Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : 'N/A'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record: PropertyRequest) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => handleViewRequest(record)}
          >
            View
          </Button>
          {!record.assignedAgent ? (
            <Button 
              type="primary" 
              size="small"
              icon={<TrophyOutlined />}
              onClick={() => handleGetBusiness(record)}
            >
              Get Business
            </Button>
          ) : record.assignedAgent === agent?.id ? (
            <Button 
              type="primary" 
              size="small"
              icon={<MessageOutlined />}
              onClick={() => handleStartChat(record)}
            >
              Chat
            </Button>
          ) : (
            <Tag color="orange">Assigned to Another Agent</Tag>
          )}
          <Popconfirm
            title="Remove Property Request"
            description="Are you sure you want to remove this property request? This action cannot be undone."
            onConfirm={() => handleRemovePropertyRequest(record)}
            okText="Yes, Remove"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button 
              type="link" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
            >
              Remove
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Client columns
  const clientColumns: ColumnsType<Client> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => (
        <Text strong>{text}</Text>
      )
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (email: string) => (
        <Text>{email}</Text>
      )
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => phone || <Text type="secondary">-</Text>
    },
    {
      title: 'Visa Type',
      dataIndex: 'visaType',
      key: 'visaType',
      render: (visaType: string) => visaType || <Text type="secondary">-</Text>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: Client) => {
        const statusConfig: Record<string, { color: string; text: string }> = {
          'pending': { color: 'orange', text: 'Pending' },
          'in-progress': { color: 'blue', text: 'In Progress' },
          'done': { color: 'green', text: 'Done' },
          'active': { color: 'green', text: 'Active' },
          'inactive': { color: 'default', text: 'Inactive' },
          'prospect': { color: 'cyan', text: 'Prospect' },
          'client': { color: 'blue', text: 'Client' }
        };
        
        const config = statusConfig[status?.toLowerCase()] || { color: 'orange', text: 'Pending' };
        
        return (
          <Dropdown
            menu={{
              items: [
                { key: 'pending', label: 'Pending', icon: <ExclamationCircleOutlined /> },
                { key: 'in-progress', label: 'In Progress', icon: <ClockCircleOutlined /> },
                { key: 'done', label: 'Done', icon: <CheckCircleOutlined /> }
              ],
              onClick: async ({ key }) => {
                try {
                  setLoading(true);
                  const result = await agentService.updateClientStatus(record._id, key as 'pending' | 'in-progress' | 'done');
                  if (result.success) {
                    message.success('Client status updated successfully');
                    loadDashboardData();
                  } else {
                    message.error(result.message || 'Failed to update status');
                  }
                } catch (error: any) {
                  console.error('Error updating client status:', error);
                  message.error(error.message || 'Failed to update status');
                } finally {
                  setLoading(false);
                }
              }
            }}
            trigger={['click']}
          >
            <Tag 
              color={config.color} 
              icon={getStatusIcon(status)}
              style={{ cursor: 'pointer' }}
            >
              {config.text}
            </Tag>
          </Dropdown>
        );
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Client) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => {
              setSelectedClient(record);
              setClientViewModalVisible(true);
            }}
          >
            View
          </Button>
          <Button 
            type="link" 
            icon={<MessageOutlined />} 
            size="small"
            onClick={() => {
              // Get agent info from context, localStorage, or user context
              let agentEmail = agent?.email || '';
              let agentName = agent?.name || '';
              
              // Fallback to localStorage if context doesn't have it
              if (!agentEmail || !agentName) {
                try {
                  const savedAgent = localStorage.getItem('seahome_agent');
                  if (savedAgent) {
                    const agentData = JSON.parse(savedAgent);
                    agentEmail = agentEmail || agentData?.email || '';
                    agentName = agentName || agentData?.name || '';
                  }
                } catch (e) {
                  console.error('Error parsing saved agent:', e);
                }
              }
              
              // Fallback to user context if agent is logged in as user with role='agent'
              if (!agentEmail || !agentName) {
                const savedUser = localStorage.getItem('seahome_user');
                if (savedUser) {
                  try {
                    const userData = JSON.parse(savedUser);
                    if (userData?.role === 'agent') {
                      agentEmail = agentEmail || userData?.email || '';
                      agentName = agentName || userData?.name || '';
                    }
                  } catch (e) {
                    console.error('Error parsing saved user:', e);
                  }
                }
              }
              
              const queryParams = new URLSearchParams({
                customerId: record._id,
                customerEmail: record.email,
                customerName: record.name,
                fromAgent: 'true',
                agentEmail: agentEmail,
                agentName: agentName
              }).toString();
              navigate(`/ChatSpot?${queryParams}`);
            }}
          >
            Contact
          </Button>
          <Popconfirm
            title="Remove Client"
            description="Are you sure you want to remove this client from your dashboard? The user account will remain, but you won't see them in your clients list."
            onConfirm={async () => {
              try {
                setLoading(true);
                const result = await agentService.removeClient(record._id);
                if (result.success) {
                  message.success('Client removed from dashboard successfully');
                  // Remove from local state immediately
                  setClients(prevClients => {
                    const updated = prevClients.filter(c => c._id !== record._id && c.email !== record.email);
                    console.log(`🗑️ Removed client ${record.name} from local state`);
                    return updated;
                  });
                  // Reload clients list
                  loadDashboardData();
                } else {
                  // If client not found (404), it was likely deleted by admin
                  if (result.message?.includes('not found') || result.message?.includes('Client not found')) {
                    message.warning('This client was already deleted. Removing from your dashboard...');
                    // Remove from local state and localStorage
                    setClients(prevClients => {
                      const updated = prevClients.filter(c => c._id !== record._id && c.email !== record.email);
                      console.log(`🗑️ Removed deleted client ${record.name} from local state`);
                      return updated;
                    });
                    // Clean up localStorage
                    try {
                      const storedClients = localStorage.getItem(AGENT_CLIENTS_STORAGE_KEY);
                      if (storedClients) {
                        const parsedClients = JSON.parse(storedClients);
                        const filtered = parsedClients.filter((c: Client) => c._id !== record._id && c.email !== record.email);
                        localStorage.setItem(AGENT_CLIENTS_STORAGE_KEY, JSON.stringify(filtered));
                      }
                    } catch (error) {
                      console.error('Error cleaning up localStorage:', error);
                    }
                  } else {
                    message.error(result.message || 'Failed to remove client');
                  }
                }
              } catch (error: any) {
                console.error('Error removing client:', error);
                // Handle 404 error (client already deleted)
                if (error.response?.status === 404 || error.message?.includes('404') || error.message?.includes('not found')) {
                  message.warning('This client was already deleted. Removing from your dashboard...');
                  // Remove from local state and localStorage
                  setClients(prevClients => {
                    const updated = prevClients.filter(c => c._id !== record._id && c.email !== record.email);
                    console.log(`🗑️ Removed deleted client ${record.name} from local state`);
                    return updated;
                  });
                  // Clean up localStorage
                  try {
                    const storedClients = localStorage.getItem(AGENT_CLIENTS_STORAGE_KEY);
                    if (storedClients) {
                      const parsedClients = JSON.parse(storedClients);
                      const filtered = parsedClients.filter((c: Client) => c._id !== record._id && c.email !== record.email);
                      localStorage.setItem(AGENT_CLIENTS_STORAGE_KEY, JSON.stringify(filtered));
                    }
                  } catch (localError) {
                    console.error('Error cleaning up localStorage:', localError);
                  }
                } else {
                  message.error(error.message || 'Failed to remove client');
                }
              } finally {
                setLoading(false);
              }
            }}
            okText="Yes, Remove"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button 
              type="link" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
            >
              Remove
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Task columns
  const taskColumns: ColumnsType<Task> = [
    {
      title: 'Task',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Task) => (
        <div>
          <Text strong>{text}</Text>
          <br />
          <Text type="secondary">{record.clientName}</Text>
        </div>
      )
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color="blue">
          {type.replace('-', ' ').charAt(0).toUpperCase() + type.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => new Date(date).toLocaleDateString()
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
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Task) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} size="small">
            View
          </Button>
          <Button type="link" icon={<EditOutlined />} size="small">
            Edit
          </Button>
        </Space>
      )
    }
  ];

  // Quick actions
  const quickActions = [
    {
      title: 'Add New Client',
      icon: <UserOutlined />,
      color: '#1890ff',
      action: () => setClientModalVisible(true)
    },
    {
      title: 'Schedule Task',
      icon: <CalendarOutlined />,
      color: '#52c41a',
      action: () => setTaskModalVisible(true)
    },
    {
      title: 'Send Communication',
      icon: <MessageOutlined />,
      color: '#722ed1',
      action: () => setCommunicationModalVisible(true)
    },
    {
      title: 'View Properties',
      icon: <HomeOutlined />,
      color: '#faad14',
      action: () => setActiveTab('properties')
    }
  ];

  // Dashboard overview
  const renderOverview = () => (
    <div>
      {/* Stats Cards */}
      <Row gutter={isMobile ? [8, 8] : [16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
        <Col xs={12} sm={12} lg={6}>
          <Card 
            size="small"
            style={{ 
              marginBottom: isMobile ? 0 : 'auto',
              textAlign: isMobile ? 'center' : 'left'
            }}
          >
            <Statistic
              title={<span style={{ fontSize: isMobile ? '11px' : '14px' }}>Total Properties</span>}
              value={agentStats.totalProperties}
              prefix={<HomeOutlined style={{ fontSize: isMobile ? '16px' : '20px' }} />}
              valueStyle={{ 
                color: '#1890ff',
                fontSize: isMobile ? '20px' : '24px'
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} lg={6}>
          <Card 
            size="small"
            style={{ 
              marginBottom: isMobile ? 0 : 'auto',
              textAlign: isMobile ? 'center' : 'left'
            }}
          >
            <Statistic
              title={<span style={{ fontSize: isMobile ? '11px' : '14px' }}>Active Clients</span>}
              value={agentStats.activeClients}
              prefix={<UserOutlined style={{ fontSize: isMobile ? '16px' : '20px' }} />}
              valueStyle={{ 
                color: '#52c41a',
                fontSize: isMobile ? '20px' : '24px'
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} lg={6}>
          <Card 
            size="small"
            style={{ 
              marginBottom: isMobile ? 0 : 'auto',
              textAlign: isMobile ? 'center' : 'left'
            }}
          >
            <Statistic
              title={<span style={{ fontSize: isMobile ? '11px' : '14px' }}>Pending Requests</span>}
              value={agentStats.pendingRequests}
              prefix={<ClockCircleOutlined style={{ fontSize: isMobile ? '16px' : '20px' }} />}
              valueStyle={{ 
                color: '#faad14',
                fontSize: isMobile ? '20px' : '24px'
              }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} lg={6}>
          <Card 
            size="small"
            style={{ 
              marginBottom: isMobile ? 0 : 'auto',
              textAlign: isMobile ? 'center' : 'left'
            }}
          >
            <Statistic
              title={<span style={{ fontSize: isMobile ? '11px' : '14px' }}>Completed Deals</span>}
              value={agentStats.completedDeals}
              prefix={<CheckCircleOutlined style={{ fontSize: isMobile ? '16px' : '20px' }} />}
              valueStyle={{ 
                color: '#52c41a',
                fontSize: isMobile ? '20px' : '24px'
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* Performance Metrics */}
      <Row gutter={isMobile ? [8, 8] : [16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
        <Col xs={24} lg={12}>
          <Card 
            title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>Performance Metrics</span>} 
            extra={!isMobile && <Button type="link" size="small">View Details</Button>}
            size={isMobile ? "small" : "default"}
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Monthly Revenue"
                  value={agentStats.monthlyRevenue}
                  prefix="¥"
                  suffix="K"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Conversion Rate"
                  value={Number.isFinite(agentStats.conversionRate) ? Math.round(agentStats.conversionRate * 1000) / 10 : 0}
                  suffix="%"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Avg Response Time"
                  value={agentStats.averageResponseTime}
                  suffix="hours"
                  valueStyle={{ color: '#faad14' }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Client Satisfaction"
                  value={agentStats.clientSatisfaction}
                  suffix="/5"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Recent Activities" extra={<Button type="link">View All</Button>}>
            {recentActivities.length === 0 ? (
              <Empty description="No recent activity yet" />
            ) : (
              <Timeline>
                {recentActivities.map((item) => (
                  <Timeline.Item key={item.key} dot={item.icon}>
                    <Text strong>{item.title}</Text>
                    {item.details ? (
                      <>
                        <br />
                        <Text type="secondary">{item.details}</Text>
                      </>
                    ) : null}
                    {item.timestamp ? (
                      <>
                        <br />
                        <Text type="secondary">{dayjs(item.timestamp).format('MMM D, YYYY HH:mm')}</Text>
                      </>
                    ) : null}
                  </Timeline.Item>
                ))}
              </Timeline>
            )}
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <Row gutter={[16, 16]}>
          {quickActions.map((action, index) => (
            <Col xs={24} sm={12} lg={6} key={index}>
              <Button
                type="default"
                icon={action.icon}
                size="large"
                style={{ 
                  width: '100%', 
                  height: 60, 
                  borderColor: action.color,
                  color: action.color
                }}
                onClick={action.action}
              >
                {action.title}
              </Button>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );

  // Properties tab
  const renderProperties = () => (
    <div>
      <Card
        title="My Properties"
        extra={
          <Space>
            <Button icon={<PlusOutlined />} type="primary">
              Add Property
            </Button>
            <Button icon={<ExportOutlined />}>
              Export
            </Button>
          </Space>
        }
      >
        <Input
          placeholder="Search properties by name, location, layout, or status"
          prefix={<SearchOutlined style={{ color: '#999' }} />}
          allowClear
          value={propertySearchTerm}
          onChange={(e) => setPropertySearchTerm(e.target.value)}
          style={{ maxWidth: 360, marginBottom: 16 }}
        />
        <Table
          columns={propertyColumns}
          dataSource={filteredProperties}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
          size={isMobile ? 'small' : 'middle'}
        />
      </Card>
    </div>
  );

  // Property Requests tab
  const renderPropertyRequests = () => (
    <div>
      <Card
        title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>Property Requests</span>}
        extra={
          <Space size={isMobile ? "small" : "middle"} wrap>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={() => setPropertyRequestModalVisible(true)}
              size={isMobile ? "small" : "middle"}
            >
              {isMobile ? "Create" : "Create Property Request"}
            </Button>
            {!isMobile && (
              <Button 
                icon={<ReloadOutlined />} 
                onClick={loadDashboardData}
                size="middle"
              >
                Refresh
              </Button>
            )}
          </Space>
        }
        size={isMobile ? "small" : "default"}
      >
        <Input
          placeholder="Search property requests by customer, email, city, station, or status"
          prefix={<SearchOutlined style={{ color: '#999' }} />}
          allowClear
          value={propertyRequestSearchTerm}
          onChange={(e) => setPropertyRequestSearchTerm(e.target.value)}
          style={{ maxWidth: 420, marginBottom: 16 }}
        />
        <Table
          columns={propertyRequestColumns}
          dataSource={filteredPropertyRequests}
          rowKey="_id"
          loading={loadingPropertyRequests}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
          size={isMobile ? 'small' : 'middle'}
        />
      </Card>
    </div>
  );

  // Clients tab
  const renderClients = () => (
    <div>
      <Card
        title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>My Clients</span>}
        extra={
          <Space size={isMobile ? "small" : "middle"} wrap>
            <Button 
              icon={<PlusOutlined />} 
              type="primary" 
              onClick={() => setClientModalVisible(true)}
              size={isMobile ? "small" : "middle"}
            >
              {isMobile ? "Add" : "Add Client"}
            </Button>
            {!isMobile && (
              <Button 
                icon={<ExportOutlined />}
                size="middle"
              >
                Export
              </Button>
            )}
          </Space>
        }
        size={isMobile ? "small" : "default"}
      >
        <Input
          placeholder="Search clients by name, email, phone, visa type, or status"
          prefix={<SearchOutlined style={{ color: '#999' }} />}
          allowClear
          value={clientSearchTerm}
          onChange={(e) => setClientSearchTerm(e.target.value)}
          style={{ maxWidth: 420, marginBottom: 16 }}
        />
        <Table
          columns={clientColumns}
          dataSource={filteredClients}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
          size={isMobile ? 'small' : 'middle'}
        />
      </Card>
    </div>
  );

  // Tasks tab
  const renderTasks = () => (
    <div>
      <Card
        title="My Tasks"
        extra={
          <Space>
            <Button icon={<CalendarOutlined />} onClick={() => navigate(agent?.name ? `/${agentNameToSlug(agent.name)}/agent-dashboard/calendar` : '/agent-dashboard/calendar')}>
              Calendar View
            </Button>
          </Space>
        }
      >
        <Table
          columns={taskColumns}
          dataSource={tasks}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
          size={isMobile ? 'small' : 'middle'}
        />
      </Card>
    </div>
  );

  // Application Tracking tab
  const renderApplicationTracking = () => (
    <div>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileTextOutlined style={{ fontSize: 18, color: '#722ed1' }} />
            <span style={{ fontSize: '16px', fontWeight: 700 }}>
              Application Tracking
            </span>
          </div>
        }
        extra={
          <Button 
            icon={<ReloadOutlined />} 
            onClick={async () => {
              try {
                setLoadingApplications(true);
                const clientsResponse = await agentService.getAgentClients();
                if (clientsResponse.success && clientsResponse.data) {
                  const allApplications: any[] = [];
                  for (const client of clientsResponse.data) {
                    try {
                      // Use the /apartment-applications endpoint and filter by user
                      // The endpoint doesn't support /user/:userId, so we fetch all and filter
                      const response = await fetch(`${API_BASE_URL}/apartment-applications`, {
                        headers: {
                          'Authorization': `Bearer ${localStorage.getItem('seahome_token')}`,
                          'Content-Type': 'application/json'
                        }
                      });
                      if (response.ok) {
                        const data = await response.json();
                        if (data.success && data.data) {
                          const applications = Array.isArray(data.data) ? data.data : [data.data];
                          // Filter applications for this specific client
                          const clientApplications = applications.filter((app: any) => {
                            const appUserId = app.user?._id || app.user || app.userId;
                            return appUserId && appUserId.toString() === client._id.toString();
                          });
                          if (clientApplications.length > 0) {
                            allApplications.push(...clientApplications);
                          }
                        }
                      } else {
                        // Log detailed error information for debugging
                        const errorText = await response.text().catch(() => 'No error details');
                        console.error(`❌ Failed to fetch applications for client ${client._id}:`, {
                          status: response.status,
                          statusText: response.statusText,
                          url: `${API_BASE_URL}/apartment-applications`,
                          error: errorText
                        });
                      }
                    } catch (error: any) {
                      // Log detailed error information for debugging
                      console.error(`❌ Error loading applications for client ${client._id}:`, {
                        message: error.message,
                        stack: error.stack,
                        url: `${API_BASE_URL}/apartment-applications`,
                        clientId: client._id,
                        clientName: client.name,
                        clientEmail: client.email
                      });
                    }
                  }
                  setApplications(allApplications);
                }
              } catch (error) {
                console.error('Error loading applications:', error);
              } finally {
                setLoadingApplications(false);
              }
            }}
            loading={loadingApplications}
          >
            Refresh
          </Button>
        }
      >
        {loadingApplications ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <LoadingOutlined style={{ fontSize: 32 }} />
            <div style={{ marginTop: 16 }}>Loading applications...</div>
          </div>
        ) : applications.length === 0 ? (
          <Empty 
            description="No applications found"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          applications.map((application: any) => (
            <ApplicationTracking
              key={application._id}
              application={application}
              showDetails={true}
              isAgent={true}
            />
          ))
        )}
      </Card>
    </div>
  );

  // Communications tab
  const renderCommunications = () => (
    <div>
      <Card
        title="Communications"
        extra={
          <Space>
            <Button icon={<PlusOutlined />} type="primary" onClick={() => navigate('/ChatSpot')}>
              Send Message
            </Button>
            <Button icon={<MailOutlined />}>
              Email Templates
            </Button>
          </Space>
        }
      >
        <List
          dataSource={communications}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button type="link" icon={<EyeOutlined />}>View</Button>,
                <Button type="link" icon={<EditOutlined />}>Edit</Button>
              ]}
            >
              <List.Item.Meta
                avatar={<Avatar icon={<MessageOutlined />} />}
                title={item.subject}
                description={
                  <div>
                    <Text>{item.clientName}</Text>
                    <br />
                    <Text type="secondary">{new Date(item.createdAt).toLocaleDateString()}</Text>
                  </div>
                }
              />
              <Tag color={getPriorityColor(item.priority)}>
                {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
              </Tag>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );

  // Analytics tab
  const renderAnalytics = () => (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Performance Trends" extra={<Text type="secondary">Last 6 months</Text>}>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <RechartsTooltip />
                  <Legend />
                  <Line type="monotone" dataKey="properties" stroke="#667eea" strokeWidth={2} activeDot={{ r: 6 }} name="Properties Added" />
                  <Line type="monotone" dataKey="requests" stroke="#ff6b6b" strokeWidth={2} name="Requests Received" />
                  <Line type="monotone" dataKey="clients" stroke="#38d9a9" strokeWidth={2} name="Clients Added" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Client Distribution">
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={clientDistributionData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {clientDistributionData.map((entry, index) => (
                      <Cell key={`client-distribution-${entry.name}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Property Performance">
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={propertyPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <RechartsTooltip />
                  <Legend />
                  <Bar dataKey="properties" name="Properties" fill="#764ba2">
                    {propertyPerformanceData.map((entry, index) => (
                      <Cell key={`property-status-${entry.status}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Communication Analytics" extra={<Text type="secondary">Monthly message status</Text>}>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={communicationAnalyticsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <RechartsTooltip />
                  <Legend />
                  {Object.keys(COMMUNICATION_STATUS_COLORS).map((status) => (
                    <Area
                      key={status}
                      type="monotone"
                      dataKey={status}
                      stackId="1"
                      stroke={COMMUNICATION_STATUS_COLORS[status]}
                      fill={COMMUNICATION_STATUS_COLORS[status]}
                      name={formatStatusLabel(status)}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // Handle profile update
  const handleUpdateProfile = async (values: any) => {
    setUpdatingProfile(true);
    try {
      // Prepare profile data - convert comma-separated strings to arrays
      const profileData: any = {
        name: values.name,
        phone: values.phone,
        bio: values.bio,
        position: values.position,
        location: values.location,
        region: values.region,
        specializations: values.specializations 
          ? values.specializations.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
          : [],
        languages: values.languages 
          ? values.languages.split(',').map((l: string) => l.trim()).filter((l: string) => l.length > 0)
          : [],
        certifications: values.certifications 
          ? values.certifications.split(',').map((c: string) => c.trim()).filter((c: string) => c.length > 0)
          : [],
        yearsExperience: values.yearsExperience,
        stats: {
          yearsExperience: values.yearsExperience || 5,
          propertiesSold: values.propertiesSold || 0,
          happyClients: values.happyClients || 0,
          successRate: values.successRate || 95
        },
        rating: values.rating || 4.5
      };

      // Update via API (currently only supports name, phone, bio)
      const result = await agentService.updateAgentProfile({
        name: profileData.name,
        phone: profileData.phone,
        bio: profileData.bio
      });
      
      if (result.success) {
        // Update local agent state with all fields
        updateAgent({
          name: profileData.name,
          phone: profileData.phone,
          ...profileData
        });
        
        message.success('Profile updated successfully');
        setProfileModalVisible(false);
        profileForm.resetFields();
      } else {
        message.error(result.message || 'Failed to update profile');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      message.error('Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Handle profile image upload
  const handleProfileImageUpload = async (file: File) => {
    setUploadingProfileImage(true);
    try {
      const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      // Convert image to base64 for preview
      const convertToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      const base64Image = await convertToBase64(file);
      setProfileImage(base64Image);

      // Upload to server
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch(`${API_BASE_URL}/agent/profile/avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          message.success('Profile image uploaded successfully');
          // Update agent data if available
          if (data.data?.avatar) {
            setProfileImage(data.data.avatar);
            // Update agent context with new avatar
            updateAgent({ avatar: data.data.avatar });
          }
        } else {
          message.error(data.message || 'Failed to upload profile image');
        }
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Failed to upload profile image' }));
        message.error(errorData.message || 'Failed to upload profile image');
      }
    } catch (error) {
      console.error('Error uploading profile image:', error);
      message.error('Failed to upload profile image. Please try again.');
    } finally {
      setUploadingProfileImage(false);
    }
  };

  // Load preferences from server
  useEffect(() => {
    const loadPreferences = async () => {
      if (!settingsDrawerVisible) return;
      
      try {
        const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/agent/preferences`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            preferencesForm.setFieldsValue({
              notifications: result.data.notifications !== false,
              emailNotifications: result.data.emailNotifications !== false,
              smsNotifications: result.data.smsNotifications === true,
              language: result.data.language || 'en',
            });
          }
        }
      } catch (error) {
        console.error('Error loading preferences:', error);
        // Use defaults if loading fails
      }
    };

    loadPreferences();
  }, [settingsDrawerVisible, preferencesForm]);

  // Handle save profile settings
  const handleSaveProfile = async () => {
    try {
      const values = await settingsForm.validateFields();
      setSavingSettings(true);
      
      const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      // Process specializations, languages, and certifications from comma-separated strings
      const specializations = values.specializations 
        ? values.specializations.split(',').map((s: string) => s.trim()).filter((s: string) => s)
        : [];
      const languages = values.languages 
        ? values.languages.split(',').map((l: string) => l.trim()).filter((l: string) => l)
        : [];
      const certifications = values.certifications 
        ? values.certifications.split(',').map((c: string) => c.trim()).filter((c: string) => c)
        : [];

      const response = await fetch(`${API_BASE_URL}/agent/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          bio: values.bio,
          position: values.position,
          location: values.location,
          region: values.region,
          specializations: specializations,
          languages: languages,
          certifications: certifications,
          stats: {
            yearsExperience: values.yearsExperience || 0,
            propertiesSold: values.propertiesSold || 0,
            happyClients: values.happyClients || 0,
            successRate: values.successRate || 0,
          },
          rating: values.rating || 0,
        }),
      });

      const result = await response.json();
      if (result.success) {
        message.success('Profile updated successfully');
        updateAgent(result.data);
      } else {
        message.error(result.message || 'Failed to update profile');
      }
    } catch (error: any) {
      if (error.errorFields) {
        return; // Form validation errors
      }
      console.error('Error saving profile:', error);
      message.error('Failed to save profile settings');
    } finally {
      setSavingSettings(false);
    }
  };

  // Handle change password
  const handleChangePassword = async () => {
    try {
      const values = await passwordForm.validateFields();
      setChangingPassword(true);
      
      const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/users/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });

      const result = await response.json();
      if (result.success) {
        message.success('Password changed successfully');
        passwordForm.resetFields();
      } else {
        message.error(result.message || 'Failed to change password');
      }
    } catch (error: any) {
      if (error.errorFields) {
        return; // Form validation errors
      }
      console.error('Error changing password:', error);
      message.error('Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  // Handle save preferences
  const handleSavePreferences = async () => {
    try {
      const values = await preferencesForm.validateFields();
      setSavingSettings(true);
      
      const token = localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/agent/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          notifications: values.notifications,
          emailNotifications: values.emailNotifications,
          smsNotifications: values.smsNotifications,
          language: values.language,
        }),
      });

      const result = await response.json();
      if (result.success) {
        message.success('Preferences saved successfully');
      } else {
        message.error(result.message || 'Failed to save preferences');
      }
    } catch (error: any) {
      if (error.errorFields) {
        return; // Form validation errors
      }
      console.error('Error saving preferences:', error);
      message.error('Failed to save preferences');
    } finally {
      setSavingSettings(false);
    }
  };

  // Settings content
  const renderSettings = () => {
    const agentData = agent as any;
    
    return (
      <div style={{ padding: isMobile ? '12px' : '24px' }}>
        <Row gutter={[isMobile ? 12 : 16, isMobile ? 12 : 16]}>
          <Col xs={24} sm={24} md={24} lg={12}>
            <Card 
              title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>Profile Settings</span>}
              style={{ marginBottom: isMobile ? 12 : 0 }}
              bodyStyle={{ padding: isMobile ? '12px' : '24px' }}
            >
              <Form 
                form={settingsForm}
                layout="vertical"
                initialValues={{
                  name: agent?.name || '',
                  email: agent?.email || '',
                  phone: agent?.phone || '',
                  bio: agentData?.bio || '',
                  position: agentData?.position || 'Real Estate Agent',
                  location: agentData?.location || 'Japan',
                  region: agentData?.region || '',
                  specializations: Array.isArray(agentData?.specializations) 
                    ? agentData.specializations.join(', ') 
                    : agentData?.specializations || '',
                  languages: Array.isArray(agentData?.languages) 
                    ? agentData.languages.join(', ') 
                    : agentData?.languages || '',
                  certifications: Array.isArray(agentData?.certifications) 
                    ? agentData.certifications.join(', ') 
                    : agentData?.certifications || '',
                  yearsExperience: agentData?.stats?.yearsExperience || agentData?.yearsExperience || 0,
                  propertiesSold: agentData?.stats?.propertiesSold || agentData?.propertiesSold || 0,
                  happyClients: agentData?.stats?.happyClients || agentData?.happyClients || 0,
                  successRate: agentData?.stats?.successRate || agentData?.successRate || 0,
                  rating: agentData?.rating || 0,
                }}
              >
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Profile Image</span>}>
                  <div style={{ marginBottom: isMobile ? 12 : 16 }}>
                    {profileImage ? (
                      <div style={{ marginBottom: isMobile ? 12 : 16, textAlign: 'center' }}>
                        <Avatar
                          size={isMobile ? 80 : 120}
                          src={profileImage}
                          style={{ marginBottom: isMobile ? 12 : 16 }}
                        />
                      </div>
                    ) : (
                      <div style={{ marginBottom: isMobile ? 12 : 16, textAlign: 'center' }}>
                        <Avatar
                          size={isMobile ? 80 : 120}
                          style={{ backgroundColor: '#1890ff', marginBottom: isMobile ? 12 : 16 }}
                        >
                          {agent?.name?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </Avatar>
                      </div>
                    )}
                    <Upload
                      name="avatar"
                      listType="picture-card"
                      showUploadList={false}
                      beforeUpload={(file) => {
                        const isImage = file.type.startsWith('image/');
                        if (!isImage) {
                          message.error('You can only upload image files!');
                          return false;
                        }
                        const isLt2M = file.size / 1024 / 1024 < 2;
                        if (!isLt2M) {
                          message.error('Image must be smaller than 2MB!');
                          return false;
                        }
                        handleProfileImageUpload(file);
                        return false;
                      }}
                      accept="image/*"
                    >
                      <div>
                        {uploadingProfileImage ? (
                          <LoadingOutlined />
                        ) : (
                          <CloudUploadOutlined />
                        )}
                        <div style={{ marginTop: 8 }}>Upload</div>
                      </div>
                    </Upload>
                  </div>
                </Form.Item>
                <Form.Item 
                  label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Name</span>}
                  name="name"
                  rules={[{ required: true, message: 'Please enter your name' }]}
                >
                  <Input size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Form.Item 
                  label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Email</span>}
                  name="email"
                  rules={[
                    { required: true, message: 'Please enter your email' },
                    { type: 'email', message: 'Please enter a valid email' }
                  ]}
                >
                  <Input size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Phone</span>} name="phone">
                  <Input size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Position</span>} name="position">
                  <Input placeholder="e.g., Real Estate Agent" size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Location</span>} name="location">
                  <Input placeholder="e.g., Japan" size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Region</span>} name="region">
                  <Input placeholder="e.g., Tokyo, Osaka" size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Bio</span>} name="bio">
                  <TextArea rows={isMobile ? 3 : 4} placeholder="Tell us about yourself..." style={{ fontSize: isMobile ? '14px' : '16px' }} />
                </Form.Item>
                <Form.Item 
                  label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Specializations</span>}
                  name="specializations"
                  tooltip={isMobile ? undefined : "Enter comma-separated values (e.g., Residential, Commercial, Luxury)"}
                >
                  <TextArea rows={isMobile ? 2 : 2} placeholder="e.g., Residential, Commercial, Luxury" style={{ fontSize: isMobile ? '14px' : '16px' }} />
                </Form.Item>
                <Form.Item 
                  label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Languages</span>}
                  name="languages"
                  tooltip={isMobile ? undefined : "Enter comma-separated values (e.g., English, Japanese, Chinese)"}
                >
                  <TextArea rows={isMobile ? 2 : 2} placeholder="e.g., English, Japanese, Chinese" style={{ fontSize: isMobile ? '14px' : '16px' }} />
                </Form.Item>
                <Form.Item 
                  label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Certifications</span>}
                  name="certifications"
                  tooltip={isMobile ? undefined : "Enter comma-separated values (e.g., REALTOR, Broker License)"}
                >
                  <TextArea rows={isMobile ? 2 : 2} placeholder="e.g., REALTOR, Broker License" style={{ fontSize: isMobile ? '14px' : '16px' }} />
                </Form.Item>
                <Divider orientation={isMobile ? undefined : "left"} style={{ marginTop: isMobile ? 16 : 24, marginBottom: isMobile ? 12 : 16, fontSize: isMobile ? '13px' : '14px' }}>
                  Statistics
                </Divider>
                <Row gutter={isMobile ? 8 : 16}>
                  <Col xs={24} sm={12}>
                    <Form.Item label={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>Years of Experience</span>} name="yearsExperience">
                      <InputNumber min={0} max={50} style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item label={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>Properties Sold</span>} name="propertiesSold">
                      <InputNumber min={0} style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'} />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={isMobile ? 8 : 16}>
                  <Col xs={24} sm={12}>
                    <Form.Item label={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>Happy Clients</span>} name="happyClients">
                      <InputNumber min={0} style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item label={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>Success Rate (%)</span>} name="successRate">
                      <InputNumber min={0} max={100} style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Rating</span>} name="rating">
                  <InputNumber min={0} max={5} step={0.1} style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'} />
                </Form.Item>
                <Button 
                  type="primary" 
                  onClick={handleSaveProfile}
                  loading={savingSettings}
                  block
                  size={isMobile ? 'middle' : 'large'}
                  style={{ marginTop: isMobile ? 12 : 16, fontSize: isMobile ? '14px' : '16px' }}
                >
                  Save Changes
                </Button>
              </Form>
            </Card>
          </Col>
        <Col xs={24} sm={24} md={24} lg={12}>
          <Card 
            title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>Account Information</span>} 
            style={{ marginBottom: isMobile ? 12 : 16 }}
            bodyStyle={{ padding: isMobile ? '12px' : '24px' }}
          >
            <Descriptions column={1} bordered size={isMobile ? 'small' : 'default'}>
              <Descriptions.Item label={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>Email</span>}>
                <Text copyable style={{ fontSize: isMobile ? '13px' : '14px' }}>
                  {agent?.email || user?.email || 'N/A'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>Agent ID</span>}>
                <Text code copyable style={{ fontSize: isMobile ? '11px' : '12px' }}>
                  {(agent as any)?._id || agent?.id || (agent as any)?.agentId || (user as any)?._id || (user as any)?.id || 'N/A'}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card 
            title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>Change Password</span>}
            bodyStyle={{ padding: isMobile ? '12px' : '24px' }}
          >
            <Form 
              form={passwordForm}
              layout="vertical"
              onFinish={handleChangePassword}
            >
              <Form.Item 
                label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Current Password</span>}
                name="currentPassword"
                rules={[{ required: true, message: 'Please enter your current password' }]}
              >
                <Input.Password placeholder="Enter current password" size={isMobile ? 'middle' : 'large'} />
              </Form.Item>
              <Form.Item 
                label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>New Password</span>}
                name="newPassword"
                rules={[
                  { required: true, message: 'Please enter a new password' },
                  { min: 6, message: 'Password must be at least 6 characters' }
                ]}
              >
                <Input.Password placeholder="Enter new password" size={isMobile ? 'middle' : 'large'} />
              </Form.Item>
              <Form.Item 
                label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Confirm New Password</span>}
                name="confirmPassword"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: 'Please confirm your new password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('The two passwords do not match!'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Confirm new password" size={isMobile ? 'middle' : 'large'} />
              </Form.Item>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={changingPassword}
                block
                size={isMobile ? 'middle' : 'large'}
                style={{ fontSize: isMobile ? '14px' : '16px' }}
              >
                Change Password
              </Button>
            </Form>
          </Card>

          <Card 
            title={<span style={{ fontSize: isMobile ? '14px' : '16px' }}>Preferences</span>} 
            style={{ marginTop: isMobile ? 12 : 16 }}
            bodyStyle={{ padding: isMobile ? '12px' : '24px' }}
          >
            <Form 
              form={preferencesForm}
              layout="vertical"
              initialValues={{
                notifications: true,
                emailNotifications: true,
                smsNotifications: false,
                language: 'en',
              }}
            >
              <Form.Item 
                label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Notifications</span>}
                name="notifications" 
                valuePropName="checked"
              >
                <Switch size={isMobile ? 'small' : 'default'} />
              </Form.Item>
              <Form.Item 
                label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Email Notifications</span>}
                name="emailNotifications" 
                valuePropName="checked"
              >
                <Switch size={isMobile ? 'small' : 'default'} />
              </Form.Item>
              <Form.Item 
                label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>SMS Notifications</span>}
                name="smsNotifications" 
                valuePropName="checked"
              >
                <Switch size={isMobile ? 'small' : 'default'} />
              </Form.Item>
              <Form.Item label={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Language</span>} name="language">
                <Select size={isMobile ? 'middle' : 'large'}>
                  <Option value="en">English</Option>
                  <Option value="ja">Japanese</Option>
                </Select>
              </Form.Item>
              <Button 
                type="primary" 
                onClick={handleSavePreferences}
                loading={savingSettings}
                block
                size={isMobile ? 'middle' : 'large'}
                style={{ fontSize: isMobile ? '14px' : '16px' }}
              >
                Save Preferences
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
    );
  };

  return (
    <Layout className="agent-dashboard" style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Use the same Header component as home page */}
      <Header />
      
      {/* Agent Dashboard Header Bar - Shows below main navigation */}
      <div style={{ 
        background: '#fff', 
        padding: isMobile ? '8px 12px' : '12px 24px', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: isMobile ? '-48px' : '-68px', // Negative margin to remove Header spacer gap
        position: 'sticky',
        top: isMobile ? '56px' : '68px', // Match Header spacer height
        zIndex: 999
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Text strong style={{ fontSize: isMobile ? '16px' : '18px', color: '#1890ff' }}>
            Agent Dashboard
          </Text>
        </div>
        <Space size={isMobile ? "small" : "middle"}>
          <Button 
            type="text" 
            icon={<UserOutlined />} 
            size={isMobile ? "middle" : "large"}
            onClick={() => {
              setProfileModalVisible(true);
              const agentData = agent as any;
              profileForm.setFieldsValue({
                name: agent?.name || '',
                email: agent?.email || '',
                phone: agent?.phone || '',
                bio: agentData?.bio || '',
                position: agentData?.position || 'Real Estate Agent',
                location: agentData?.location || 'Japan',
                region: agentData?.region || '',
                specializations: Array.isArray(agentData?.specializations) 
                  ? agentData.specializations.join(', ') 
                  : agentData?.specializations || '',
                languages: Array.isArray(agentData?.languages) 
                  ? agentData.languages.join(', ') 
                  : agentData?.languages || '',
                certifications: Array.isArray(agentData?.certifications) 
                  ? agentData.certifications.join(', ') 
                  : agentData?.certifications || '',
                yearsExperience: agentData?.stats?.yearsExperience || agentData?.yearsExperience || 5,
                propertiesSold: agentData?.stats?.propertiesSold || agentData?.propertiesSold || 0,
                happyClients: agentData?.stats?.happyClients || agentData?.happyClients || 0,
                successRate: agentData?.stats?.successRate || agentData?.successRate || 95,
                rating: agentData?.rating || 4.5
              });
            }}
            title="Profile"
            style={{
              display: isMobile ? 'none' : 'inline-flex'
            }}
          >
            {isMobile ? '' : 'Profile'}
          </Button>
          <Button 
            type="text" 
            icon={<SettingOutlined />} 
            size={isMobile ? "middle" : "large"}
            onClick={() => {
              setSettingsDrawerVisible(true);
              // Initialize form values when opening with all agent data
              const agentData = agent as any;
              settingsForm.setFieldsValue({
                name: agent?.name || '',
                email: agent?.email || '',
                phone: agent?.phone || '',
                bio: agentData?.bio || '',
                position: agentData?.position || 'Real Estate Agent',
                location: agentData?.location || 'Japan',
                region: agentData?.region || '',
                specializations: Array.isArray(agentData?.specializations) 
                  ? agentData.specializations.join(', ') 
                  : agentData?.specializations || '',
                languages: Array.isArray(agentData?.languages) 
                  ? agentData.languages.join(', ') 
                  : agentData?.languages || '',
                certifications: Array.isArray(agentData?.certifications) 
                  ? agentData.certifications.join(', ') 
                  : agentData?.certifications || '',
                yearsExperience: agentData?.stats?.yearsExperience || agentData?.yearsExperience || 0,
                propertiesSold: agentData?.stats?.propertiesSold || agentData?.propertiesSold || 0,
                happyClients: agentData?.stats?.happyClients || agentData?.happyClients || 0,
                successRate: agentData?.stats?.successRate || agentData?.successRate || 0,
                rating: agentData?.rating || 0,
              });
            }}
            title="Settings"
            style={{
              width: isMobile ? 40 : 48,
              height: isMobile ? 40 : 48
            }}
          />
          <Popover
            content={
              <div style={{ width: isMobile ? '90vw' : 360, maxHeight: 500, overflowY: 'auto' }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: 12,
                  paddingBottom: 12,
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <Text strong style={{ fontSize: 16 }}>Notifications</Text>
                  {notifications.filter((n: any) => n.unread).length > 0 && (
                    <Button 
                      type="link" 
                      size="small"
                      onClick={handleMarkAllAsRead}
                    >
                      Mark all as read
                    </Button>
                  )}
                </div>
                {loadingNotifications ? (
                  <div style={{ textAlign: 'center', padding: '24px' }}>
                    <LoadingOutlined style={{ fontSize: 24 }} />
                  </div>
                ) : notifications.length === 0 ? (
                  <Empty 
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No notifications"
                    style={{ padding: '24px 0' }}
                  />
                ) : (
                  <List
                    dataSource={notifications}
                    renderItem={(item: any) => (
                      <List.Item
                        style={{
                          cursor: 'pointer',
                          padding: '12px',
                          backgroundColor: item.unread ? '#f6ffed' : 'transparent',
                          borderLeft: item.unread ? '3px solid #52c41a' : '3px solid transparent',
                          marginBottom: 8,
                          borderRadius: 4
                        }}
                        onClick={() => handleNotificationClick(item)}
                      >
                        <List.Item.Meta
                          avatar={
                            <Avatar 
                              style={{ 
                                backgroundColor: 
                                  item.type === 'property_request' ? '#1890ff' :
                                  item.type === 'communication' ? '#52c41a' :
                                  item.type === 'system' ? '#722ed1' :
                                  '#13c2c2'
                              }}
                              icon={
                                item.type === 'property_request' ? <HomeOutlined /> :
                                item.type === 'communication' ? <MessageOutlined /> :
                                item.type === 'system' ? <InfoCircleOutlined /> :
                                <BellOutlined />
                              }
                            />
                          }
                          title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text strong style={{ fontSize: 14 }}>{item.title}</Text>
                              {item.unread && <Badge status="processing" />}
                            </div>
                          }
                          description={
                            <div>
                              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                                {item.message}
                              </Text>
                              <Text type="secondary" style={{ fontSize: 11 }}>
                                {dayjs(item.timestamp).format('MMM DD, YYYY HH:mm')}
                              </Text>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                )}
              </div>
            }
            title={null}
            trigger="click"
            open={notificationPopoverVisible}
            onOpenChange={setNotificationPopoverVisible}
            placement="bottomRight"
          >
            <Badge count={notifications.filter((n: any) => n.unread).length} size="small">
              <Button 
                type="text" 
                icon={<BellOutlined />} 
                size={isMobile ? "middle" : "large"}
                style={{ 
                  borderRadius: 8,
                  width: isMobile ? 40 : 48,
                  height: isMobile ? 40 : 48,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              />
            </Badge>
          </Popover>
          {!isMobile && <Text strong>{agent?.name || user?.name}</Text>}
        </Space>
      </div>

      <Layout>
        {/* Desktop Sidebar */}
        {!isMobile && (
          <Sider 
            width={250} 
            style={{ 
              background: '#fff', 
              margin: '24px 0 24px 24px', 
              borderRadius: 8 
            }}
          >
            <div style={{ padding: '24px 16px' }}>
              <Title level={4} style={{ marginBottom: 24 }}>Navigation</Title>
              <Menu
                mode="inline"
                selectedKeys={[activeTab]}
                style={{ border: 'none' }}
                onClick={({ key }) => setActiveTab(key)}
              >
                <Menu.Item key="overview" icon={<HomeOutlined />}>
                  Overview
                </Menu.Item>
                <Menu.Item key="properties" icon={<HomeOutlined />}>
                  Properties
                </Menu.Item>
                <Menu.Item key="property-requests" icon={<FileTextOutlined />}>
                  Property Requests
                </Menu.Item>
                <Menu.Item key="clients" icon={<UserOutlined />}>
                  Clients
                </Menu.Item>
                <Menu.Item key="tasks" icon={<CalendarOutlined />}>
                  Tasks
                </Menu.Item>
                <Menu.Item key="communications" icon={<MessageOutlined />}>
                  Chat in Chat
                </Menu.Item>
                <Menu.Item key="application-tracking" icon={<FileTextOutlined />}>
                  Application Tracking
                </Menu.Item>
                <Menu.Item key="analytics" icon={<BarChartOutlined />}>
                  Analytics
                </Menu.Item>
              </Menu>

              <Divider />

              <Title level={5} style={{ marginBottom: 16 }}>Quick Stats</Title>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">Properties</Text>
                <br />
                <Text strong>{agentStats.totalProperties}</Text>
              </div>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">Active Clients</Text>
                <br />
                <Text strong>{agentStats.activeClients}</Text>
              </div>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">Pending Tasks</Text>
                <br />
                <Text strong>{tasks.filter(t => t.status === 'pending').length}</Text>
              </div>
            </div>
          </Sider>
        )}

        {/* Mobile Drawer Menu */}
        <Drawer
          title="Navigation"
          placement="left"
          onClose={() => setMobileMenuVisible(false)}
          open={mobileMenuVisible}
          width={280}
          bodyStyle={{ padding: 0 }}
        >
          <Menu
            mode="inline"
            selectedKeys={[activeTab]}
            style={{ border: 'none' }}
            onClick={({ key }) => {
              setActiveTab(key);
              setMobileMenuVisible(false);
            }}
          >
            <Menu.Item key="overview" icon={<HomeOutlined />}>
              Overview
            </Menu.Item>
            <Menu.Item key="properties" icon={<HomeOutlined />}>
              Properties
            </Menu.Item>
            <Menu.Item key="property-requests" icon={<FileTextOutlined />}>
              Property Requests
            </Menu.Item>
            <Menu.Item key="clients" icon={<UserOutlined />}>
              Clients
            </Menu.Item>
            <Menu.Item key="tasks" icon={<CalendarOutlined />}>
              Tasks
            </Menu.Item>
            <Menu.Item key="communications" icon={<MessageOutlined />}>
              Chat in Chat
            </Menu.Item>
            <Menu.Item key="application-tracking" icon={<FileTextOutlined />}>
              Application Tracking
            </Menu.Item>
            <Menu.Item key="analytics" icon={<BarChartOutlined />}>
              Analytics
            </Menu.Item>
          </Menu>

          <Divider />

          <div style={{ padding: '16px' }}>
            <Title level={5} style={{ marginBottom: 16 }}>Quick Stats</Title>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">Properties</Text>
              <br />
              <Text strong>{agentStats.totalProperties}</Text>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">Active Clients</Text>
              <br />
              <Text strong>{agentStats.activeClients}</Text>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">Pending Tasks</Text>
              <br />
              <Text strong>{tasks.filter(t => t.status === 'pending').length}</Text>
            </div>
          </div>
        </Drawer>

        {/* Settings Drawer */}
        <Drawer
          title={<span style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 600 }}>Settings</span>}
          placement="right"
          onClose={() => setSettingsDrawerVisible(false)}
          open={settingsDrawerVisible}
          width={isMobile ? '100%' : 800}
          bodyStyle={{ padding: 0 }}
          style={{ zIndex: 1001 }}
        >
          {renderSettings()}
        </Drawer>

        <Content style={{ 
          margin: isMobile ? '0' : '24px 24px 24px 0', 
          padding: isMobile ? '12px' : '24px', 
          background: '#fff', 
          borderRadius: isMobile ? 0 : 8,
          minHeight: isMobile ? 'calc(100vh - 120px)' : 'calc(100vh - 128px)', // Account for both headers
          marginTop: isMobile ? '0' : '24px'
        }}>
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab} 
            type={isMobile ? "line" : "card"}
            style={{ fontSize: isMobile ? '12px' : '14px' }}
            tabBarStyle={{
              marginBottom: isMobile ? 12 : 24,
              padding: isMobile ? '0 8px' : '0'
            }}
            moreIcon={isMobile ? <MenuOutlined /> : undefined}
            items={[
              {
                key: 'overview',
                label: 'Overview',
                children: renderOverview()
              },
              {
                key: 'properties',
                label: 'Properties',
                children: renderProperties()
              },
              {
                key: 'property-requests',
                label: isMobile ? 'Requests' : 'Property Requests',
                children: renderPropertyRequests()
              },
              {
                key: 'clients',
                label: 'Clients',
                children: renderClients()
              },
              {
                key: 'tasks',
                label: 'Tasks',
                children: renderTasks()
              },
              {
                key: 'communications',
                label: isMobile ? 'Chat' : 'Chat in Chat',
                children: renderCommunications()
              },
              {
                key: 'application-tracking',
                label: isMobile ? 'Applications' : 'Application Tracking',
                children: renderApplicationTracking()
              },
              {
                key: 'analytics',
                label: 'Analytics',
                children: renderAnalytics()
              }
            ]}
          />
        </Content>
      </Layout>

      {/* Property Request Detail Drawer */}
      <Drawer
        title="Property Request Details"
        placement="right"
        onClose={() => setRequestDetailVisible(false)}
        open={requestDetailVisible}
        width={600}
      >
        {selectedRequest && (() => {
          const request = selectedRequest;
          return (
            <div>
              <Card size="small" style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Title level={4}>{request.customerName}</Title>
                    <Text type="secondary">{request.customerEmail}</Text>
                  <br />
                  <Space style={{ marginTop: 8 }}>
                    <Tag color={
                      request.status === 'pending' ? 'blue' : 
                      request.status === 'in-progress' ? 'orange' : 
                      request.status === 'completed' ? 'green' : 'red'
                    }>
                      {request.status?.replace('-', ' ').charAt(0).toUpperCase() + request.status?.slice(1) || 'Pending'}
                    </Tag>
                    {request.assignedAgent && (
                      <Tag color="green">Assigned</Tag>
                    )}
                  </Space>
                </Col>
              </Row>
            </Card>

            <Card size="small" style={{ marginBottom: 16 }}>
              <Title level={5}>Requirements</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text><EnvironmentOutlined /> <strong>Area / City:</strong> {request.city || 'N/A'}</Text>
                {request.stationName && (
                  <Text><EnvironmentOutlined /> <strong>Stations:</strong> {request.stationName}</Text>
                )}
                <Text><DollarOutlined /> <strong>Rent Budget (Japanese Yen):</strong> ¥{request.rentBudget || '0'}</Text>
                {request.initialCost && (
                  <Text><DollarOutlined /> <strong>Initial Cost Budget Maximum (Japanese Yen):</strong> ¥{request.initialCost}</Text>
                )}
                <Text><strong>Number of Residents:</strong> {request.residents || 'N/A'}</Text>
                {request.residents === 'alone' ? (
                  <Text><strong>Number of Persons:</strong> 1</Text>
                ) : (request.residents === 'family' || request.residents === 'friends') && request.numberOfPersons ? (
                  <Text><strong>Number of Persons:</strong> {request.numberOfPersons}</Text>
                ) : request.residents === 'couple' ? (
                  <Text><strong>Number of Persons:</strong> 2</Text>
                ) : null}
                <Text><CalendarOutlined /> <strong>Move-in Date:</strong> {request.moveInDate ? new Date(request.moveInDate).toLocaleDateString() : 'N/A'}</Text>
                {request.layout && (
                  <Text><strong>Layout (Number of Rooms):</strong> {request.layout}</Text>
                )}
                {request.japaneseLevel && (
                  <Text><strong>Japanese Language Ability:</strong> {request.japaneseLevel}</Text>
                )}
                {request.visaType && (
                  <Text><strong>Visa Type:</strong> {request.visaType}</Text>
                )}
                {request.hasChildrenUnder10 && (
                  <Text><strong>Children Under 10:</strong> {request.hasChildrenUnder10 === 'yes' ? 'Yes' : 'No'}</Text>
                )}
              </Space>
            </Card>

            <Card size="small" style={{ marginBottom: 16 }}>
              <Title level={5}>Additional Notes</Title>
              <Text>{request.additionalNotes || 'No additional notes provided.'}</Text>
            </Card>

            <Card size="small">
              <Title level={5}>Actions</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                {!request.assignedAgent ? (
                  <Button 
                    type="primary" 
                    block
                    icon={<TrophyOutlined />}
                    onClick={() => {
                      handleGetBusiness(request);
                      setRequestDetailVisible(false);
                    }}
                  >
                    Get Business
                  </Button>
                ) : request.assignedAgent === agent?.id ? (
                  <Button 
                    type="primary" 
                    block
                    icon={<MessageOutlined />}
                    onClick={() => {
                      handleStartChat(request);
                      setRequestDetailVisible(false);
                    }}
                  >
                    Start Chat with Customer
                  </Button>
                ) : (
                  <Alert
                    message="Already Assigned"
                    description="This request has been assigned to another agent."
                    type="info"
                    showIcon
                  />
                )}
              </Space>
            </Card>
          </div>
          );
        })()}
      </Drawer>

      {/* Client View Modal */}
      <Modal
        title={
          <div>
            <Title level={4} style={{ margin: 0 }}>Client Details</Title>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Client is now visible on the website
            </Text>
          </div>
        }
        open={clientViewModalVisible}
        onCancel={() => {
          setClientViewModalVisible(false);
          setSelectedClient(null);
        }}
        footer={[
          <Button 
            key="contact" 
            type="primary"
            icon={<MessageOutlined />}
            onClick={() => {
              if (selectedClient) {
                let agentEmail = agent?.email || '';
                let agentName = agent?.name || '';
                
                if (!agentEmail || !agentName) {
                  try {
                    const savedAgent = localStorage.getItem('seahome_agent');
                    if (savedAgent) {
                      const agentData = JSON.parse(savedAgent);
                      agentEmail = agentEmail || agentData?.email || '';
                      agentName = agentName || agentData?.name || '';
                    }
                  } catch (e) {
                    console.error('Error parsing saved agent:', e);
                  }
                }
                
                const queryParams = new URLSearchParams({
                  customerId: selectedClient._id,
                  customerEmail: selectedClient.email,
                  customerName: selectedClient.name,
                  fromAgent: 'true',
                  agentEmail: agentEmail,
                  agentName: agentName
                }).toString();
                setClientViewModalVisible(false);
                navigate(`/ChatSpot?${queryParams}`);
              }
            }}
          >
            Contact Client
          </Button>,
          <Button key="close" onClick={() => {
            setClientViewModalVisible(false);
            setSelectedClient(null);
          }}>
            Close
          </Button>
        ]}
        width={700}
      >
        {selectedClient && (() => {
          const client = selectedClient;
          return (
            <div>
              <Alert
                message="Client Account Created"
                description={`${client.name} has been successfully created and is now visible on the website. The client can log in using their email and password.`}
                type="success"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Card size="small" style={{ marginBottom: 16 }}>
                <Title level={4}>Client Information</Title>
                <Descriptions column={1} bordered>
                  <Descriptions.Item label="User ID">
                    <Text code copyable style={{ fontSize: '14px' }}>
                      {client._id}
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Name">
                    <Text strong style={{ fontSize: '16px' }}>{client.name}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Email">
                    <Text copyable>{client.email}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    <Text>{client.phone || <Text type="secondary">Not provided</Text>}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Visa Type">
                    <Text>{client.visaType || <Text type="secondary">Not specified</Text>}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Tag 
                      color={
                        client.status === 'pending' ? 'orange' :
                        client.status === 'in-progress' ? 'blue' :
                        client.status === 'done' ? 'green' : 'default'
                      }
                      icon={getStatusIcon(client.status)}
                    >
                      {client.status ? client.status.replace('-', ' ').charAt(0).toUpperCase() + client.status.slice(1) : 'Pending'}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Account Created">
                    <Text>{client.createdAt ? new Date(client.createdAt).toLocaleString() : 'Just now'}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Last Contact">
                    <Text type="secondary">
                      {client.lastContact ? new Date(client.lastContact).toLocaleString() : 'No contact yet'}
                    </Text>
                  </Descriptions.Item>
                </Descriptions>
              </Card>
              <Card size="small" title="Account Access">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Text strong>Login Credentials:</Text>
                  <Text>Email: <Text code>{client.email}</Text></Text>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    The client can log in using their email and the password you set during account creation.
                  </Text>
                </Space>
              </Card>
            </div>
          );
        })()}
      </Modal>

      {/* Modals */}
      <Modal
        title="Create Client Account"
        open={clientModalVisible}
        onCancel={() => {
          setClientModalVisible(false);
          clientForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Alert
          message="Create User Account for Client"
          description="You can create unlimited user accounts for your clients. If a user is already registered, you cannot create an account for them."
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
        <Form 
          form={clientForm}
          layout="vertical"
          onFinish={async (values) => {
            setLoading(true);
            try {
              // Store form values before API call
              const formValues = { ...values };
              
              const result = await agentService.createClientAccount({
                name: formValues.name,
                email: formValues.email,
                password: formValues.password,
                phone: formValues.phone,
                visaType: formValues.visaType
              });

              if (result.success && result.data) {
                try {
                  message.success({
                    content: 'Client account created successfully! Viewing client details...',
                    duration: 3
                  });
                  
                  // Prepare client data for display with safe property access
                  const clientData = result.data || {};
                  const currentDate = new Date().toISOString();
                  const agentId = agent?.id || user?._id || user?.id || '';
                  
                  const newClientData: Client = {
                    _id: clientData._id || '',
                    name: clientData.name || formValues?.name || '',
                    email: clientData.email || formValues?.email || '',
                    phone: clientData.phone || formValues?.phone || '',
                    nationality: clientData.nationality || '',
                    visaType: clientData.visaType || formValues?.visaType || '',
                    budget: clientData.budget || 0,
                    preferredLocation: clientData.preferredLocation || '',
                    moveInDate: clientData.moveInDate || '',
                    status: (clientData.clientStatus || 'pending') as 'pending' | 'in-progress' | 'done' | 'active' | 'inactive' | 'prospect' | 'client',
                    lastContact: clientData.createdAt || clientData.updatedAt || currentDate,
                    notes: clientData.notes || '',
                    assignedAgent: clientData.assignedAgent || agentId,
                    createdAt: clientData.createdAt || currentDate,
                    updatedAt: clientData.updatedAt || currentDate
                  };
                  
                  // Add the new client to the clients list immediately
                  setClients(prevClients => {
                    // Check if client already exists (avoid duplicates)
                    const exists = prevClients.some(c => c._id === newClientData._id || c.email === newClientData.email);
                    if (exists) {
                      console.log('Client already in list, updating instead of adding');
                      return prevClients.map(c => 
                        c._id === newClientData._id || c.email === newClientData.email 
                          ? newClientData 
                          : c
                      );
                    }
                    // Add new client at the beginning of the list
                    console.log('✅ Added new client to state:', newClientData.name, newClientData.email);
                    
                    // Track this client as recently created (prevent it from being cleared)
                    if (newClientData._id) {
                      recentlyCreatedClientsRef.current.add(newClientData._id);
                      // Remove from tracking after 30 seconds (enough time for database indexing)
                      setTimeout(() => {
                        recentlyCreatedClientsRef.current.delete(newClientData._id);
                      }, 30000);
                    }
                    if (newClientData.email) {
                      recentlyCreatedClientsRef.current.add(newClientData.email);
                      setTimeout(() => {
                        recentlyCreatedClientsRef.current.delete(newClientData.email);
                      }, 30000);
                    }
                    
                    return [newClientData, ...prevClients];
                  });
                  
                  // Close modal and reset form
                  setClientModalVisible(false);
                  clientForm.resetFields();
                  
                  // Show client details immediately
                  setSelectedClient(newClientData);
                  setClientViewModalVisible(true);
                  
                  // Reload clients list in background with a longer delay to ensure database consistency
                  // CRITICAL: Use smart merge to preserve newly created clients
                  // Skip reload if API is returning 0 clients (likely indexing delay or query issue)
                  setTimeout(() => {
                    console.log(`🔄 Reloading clients after 5 seconds delay...`);
                    
                    // Only reload clients, not the entire dashboard to avoid clearing state
                    agentService.getAgentClients().then(clientsResponse => {
                      if (clientsResponse.success && clientsResponse.data && clientsResponse.data.length > 0) {
                        // Only update if API returns clients (database has indexed them)
                        const apiClients = clientsResponse.data;
                        console.log(`✅ API now has ${apiClients.length} clients, updating...`);
                        setClients(prevClients => {
                          // Merge API clients with local clients
                          const apiClientMap = new Map();
                          apiClients.forEach((client: Client) => {
                            if (client._id) apiClientMap.set(client._id, client);
                            if (client.email) apiClientMap.set(client.email, client);
                          });
                          
                          const merged = [...apiClients];
                          prevClients.forEach(localClient => {
                            const existsInApi = apiClientMap.has(localClient._id) || apiClientMap.has(localClient.email);
                            if (!existsInApi && (localClient._id || localClient.email)) {
                              merged.push(localClient);
                            }
                          });
                          
                          return merged.filter((client, index, self) => 
                            index === self.findIndex(c => 
                              (c._id && client._id && c._id === client._id) || 
                              (c.email && client.email && c.email === client.email)
                            )
                          );
                        });
                      } else {
                        console.log(`⚠️ API still returns ${clientsResponse.data?.length || 0} clients, preserving local clients`);
                        // Don't update - keep local clients
                      }
                    }).catch(err => {
                      console.error('⚠️ Error reloading clients after adding client:', err);
                      console.log('✅ Newly added client remains in state despite reload failure');
                    });
                  }, 5000); // Increased delay to 5 seconds for production database consistency
                } catch (displayError: any) {
                  console.error('Error displaying client details:', displayError);
                  message.warning('Client created successfully, but there was an error displaying details. Please refresh the clients list.');
                  setClientModalVisible(false);
                  clientForm.resetFields();
                  
                  // Still try to add client to state even if display fails
                  const clientData = result.data || {};
                  const currentDate = new Date().toISOString();
                  const agentId = agent?.id || user?._id || user?.id || '';
                  
                  const newClientData: Client = {
                    _id: clientData._id || '',
                    name: clientData.name || formValues?.name || '',
                    email: clientData.email || formValues?.email || '',
                    phone: clientData.phone || formValues?.phone || '',
                    nationality: clientData.nationality || '',
                    visaType: clientData.visaType || formValues?.visaType || '',
                    budget: clientData.budget || 0,
                    preferredLocation: clientData.preferredLocation || '',
                    moveInDate: clientData.moveInDate || '',
                    status: (clientData.clientStatus || 'pending') as 'pending' | 'in-progress' | 'done' | 'active' | 'inactive' | 'prospect' | 'client',
                    lastContact: clientData.createdAt || clientData.updatedAt || currentDate,
                    notes: clientData.notes || '',
                    assignedAgent: clientData.assignedAgent || agentId,
                    createdAt: clientData.createdAt || currentDate,
                    updatedAt: clientData.updatedAt || currentDate
                  };
                  
                  setClients(prevClients => {
                    const exists = prevClients.some(c => c._id === newClientData._id || c.email === newClientData.email);
                    if (exists) {
                      return prevClients.map(c => 
                        c._id === newClientData._id || c.email === newClientData.email 
                          ? newClientData 
                          : c
                      );
                    }
                    return [newClientData, ...prevClients];
                  });
                  
                  // Reload with delay
                  // NOTE: If API fails, the client will remain in state
                  setTimeout(() => {
                    loadDashboardData().catch(err => {
                      console.error('⚠️ Error reloading dashboard data after adding client:', err);
                      console.log('✅ Newly added client remains in state despite reload failure');
                    });
                  }, 2000); // Increased delay for production database consistency
                }
              } else {
                // Check if authentication is required
                if (result.requiresReauth) {
                  message.error(result.message || 'Your session has expired. Please log in again.');
                  // Redirect to signup after a short delay
                  setTimeout(() => {
                    agentLogout();
                    navigate('/');
                  }, 2000);
                } else {
                  message.error(result.message || 'Failed to create client account');
                }
              }
            } catch (error: any) {
              console.error('Error creating client account:', error);
              // Check if it's an authentication error
              if (error.message?.includes('token') || error.message?.includes('authentication')) {
                message.error('Your session has expired. Please log in again.');
                setTimeout(() => {
                  agentLogout();
                  navigate('/');
                }, 2000);
              } else {
                message.error(error.message || 'Failed to create client account');
              }
            } finally {
              setLoading(false);
            }
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label="Name" 
                name="name"
                rules={[{ required: true, message: 'Please enter client name' }]}
              >
                <Input placeholder="Enter client name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label="Email" 
                name="email"
                rules={[
                  { required: true, message: 'Please enter email address' },
                  { type: 'email', message: 'Please enter a valid email address' }
                ]}
              >
                <Input placeholder="Enter email address" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label="Password" 
                name="password"
                rules={[
                  { required: true, message: 'Please enter password' },
                  { min: 6, message: 'Password must be at least 6 characters' }
                ]}
              >
                <Input.Password placeholder="Enter password" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label="Confirm Password" 
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Please confirm password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Confirm password" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Phone" name="phone">
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Visa Type" name="visaType">
                <Input placeholder="Enter visa type (optional)" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Create Client Account
              </Button>
              <Button onClick={() => {
                setClientModalVisible(false);
                clientForm.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Add New Task"
        open={taskModalVisible}
        onCancel={() => {
          setTaskModalVisible(false);
          taskForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form 
          layout="vertical" 
          form={taskForm}
          initialValues={{ type: 'follow-up', priority: 'medium' }}
          onFinish={handleAddTask}
        >
          <Form.Item 
            label="Task Title" 
            name="title"
            rules={[{ required: true, message: 'Please enter a task title' }]}
          >
            <Input placeholder="Enter task title" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <TextArea rows={3} placeholder="Add more context (optional)" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Type" name="type">
                <Select placeholder="Select type">
                  <Option value="follow-up">Follow-up</Option>
                  <Option value="meeting">Meeting</Option>
                  <Option value="property-viewing">Property Viewing</Option>
                  <Option value="documentation">Documentation</Option>
                  <Option value="other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Priority" name="priority">
                <Select placeholder="Select priority">
                  <Option value="low">Low</Option>
                  <Option value="medium">Medium</Option>
                  <Option value="high">High</Option>
                  <Option value="urgent">Urgent</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item 
            label="Due Date & Time"
            name="dueDate"
            rules={[{ required: true, message: 'Please select a due date and time' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              placeholder="Select date and time"
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={taskSubmitting}>
            Add Task
          </Button>
        </Form>
      </Modal>

      <Modal
        title="Send Communication"
        open={communicationModalVisible}
        onCancel={() => setCommunicationModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form layout="vertical">
          <Form.Item label="Client">
            <Select placeholder="Select client">
              {clients.map(client => (
                <Option key={client._id} value={client._id}>{client.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="Subject" required>
            <Input />
          </Form.Item>
          <Form.Item label="Message" required>
            <TextArea rows={6} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Type">
                <Select>
                  <Option value="email">Email</Option>
                  <Option value="phone">Phone</Option>
                  <Option value="meeting">Meeting</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Priority">
                <Select>
                  <Option value="low">Low</Option>
                  <Option value="medium">Medium</Option>
                  <Option value="high">High</Option>
                  <Option value="urgent">Urgent</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary">Send Message</Button>
        </Form>
      </Modal>

      {/* Create Property Request Modal */}
      <Modal
        title="Create Property Request"
        open={propertyRequestModalVisible}
        onCancel={() => {
          setPropertyRequestModalVisible(false);
          propertyRequestForm.resetFields();
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={propertyRequestForm}
          layout="vertical"
          onFinish={handleCreatePropertyRequest}
        >
          <Form.Item
            label="Select the User"
            name="customerId"
            rules={[{ required: true, message: 'Please select a customer' }]}
          >
            <Select
              placeholder="Select a customer registered under you"
              showSearch
              allowClear
              optionFilterProp="label"
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              options={clients
                .filter((client) => !!client?._id)
                .map((client) => ({
                  value: String(client._id),
                  label: `${client.name} (${client.email})`,
                }))}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Area / City"
                name="city"
                rules={[{ required: true, message: 'Please enter the area/city' }]}
              >
                <Input placeholder="e.g., Tokyo, Osaka" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Stations"
                name="stationName"
                tooltip="Stations customer needs to find the apartment near"
              >
                <Input placeholder="e.g., Shibuya Station, Shinjuku Station" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Rent Budget (Japanese Yen)"
                name="rentBudget"
                rules={[{ required: true, message: 'Please enter rent budget' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="e.g., 80000"
                  min={0}
                  prefix="¥"
                  formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                  parser={currencyParser}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Initial Cost Budget Maximum (Japanese Yen)"
                name="initialCost"
                rules={[{ required: true, message: 'Please enter initial cost budget' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="e.g., 200000"
                  min={0}
                  prefix="¥"
                  formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                  parser={currencyParser}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Number of Residents"
                name="residents"
                rules={[{ required: true, message: 'Please select number of residents' }]}
              >
                <Select placeholder="Select option">
                  <Option value="alone">Alone</Option>
                  <Option value="couple">Couple</Option>
                  <Option value="with family">With Family</Option>
                  <Option value="with friends">With Friends</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                noStyle
                shouldUpdate={(prevValues, currentValues) => prevValues.residents !== currentValues.residents}
              >
                {({ getFieldValue }) => {
                  const residents = getFieldValue('residents');
                  if (residents === 'alone') {
                    return null;
                  }
                  if (residents === 'couple') {
                    return (
                      <Form.Item
                        label="Do you have kids?"
                        name="hasChildrenUnder10"
                        rules={[{ required: true, message: 'Please select an option' }]}
                      >
                        <Select placeholder="Select option">
                          <Option value="yes">Have kids</Option>
                          <Option value="no">Don't have kids</Option>
                        </Select>
                      </Form.Item>
                    );
                  }
                  return (
                    <Form.Item
                      label="Number of Persons"
                      name="numberOfPersons"
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        placeholder="e.g., 2"
                        min={1}
                      />
                    </Form.Item>
                  );
                }}
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Move-in Date"
                name="moveInDate"
                rules={[{ required: true, message: 'Please select move-in date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  format="YYYY-MM-DD"
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Layout (Number of Rooms)"
                name="layout"
                rules={[{ required: true, message: 'Please select apartment layout' }]}
              >
                <Select placeholder="Select layout">
                  <Option value="1R">1R</Option>
                  <Option value="1K">1K</Option>
                  <Option value="1DK">1DK</Option>
                  <Option value="1LDK">1LDK</Option>
                  <Option value="2K">2K</Option>
                  <Option value="2DK">2DK</Option>
                  <Option value="2LDK">2LDK</Option>
                  <Option value="3K">3K</Option>
                  <Option value="3DK">3DK</Option>
                  <Option value="3LDK">3LDK</Option>
                  <Option value="4LDK">4LDK</Option>
                  <Option value="5LDK+">5LDK+</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Nationality"
                name="nationality"
              >
                <Input placeholder="e.g., American, British, Chinese" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Japanese Language Ability"
                name="japaneseLevel"
              >
                <Select placeholder="Select level">
                  <Option value="None">None</Option>
                  <Option value="Beginner">Beginner</Option>
                  <Option value="Intermediate">Intermediate</Option>
                  <Option value="Advanced">Advanced</Option>
                  <Option value="Native">Native</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="How Many Years in Japan Now"
                name="yearsInJapan"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="e.g., 2"
                  min={0}
                  max={100}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Visa Type"
                name="visaType"
              >
                <Select placeholder="Select visa type">
                  <Option value="Student Visa">Student Visa</Option>
                  <Option value="Working Visa">Working Visa</Option>
                  <Option value="Spouse Visa">Spouse Visa</Option>
                  <Option value="Permanent Resident">Permanent Resident</Option>
                  <Option value="Tourist Visa">Tourist Visa</Option>
                  <Option value="Business Visa">Business Visa</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Other Requests"
            name="additionalNotes"
          >
            <Input.TextArea
              rows={4}
              placeholder="Any additional requirements or notes..."
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={submittingPropertyRequest}
              >
                Create Property Request
              </Button>
              <Button onClick={() => {
                setPropertyRequestModalVisible(false);
                propertyRequestForm.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Profile Edit Modal - Comprehensive */}
      <Modal
        title={
          <div>
            <Title level={3} style={{ margin: 0 }}>Edit Agent Profile</Title>
            <Text type="secondary">Update your profile information and showcase your expertise</Text>
          </div>
        }
        open={profileModalVisible}
        onCancel={() => {
          setProfileModalVisible(false);
          profileForm.resetFields();
        }}
        footer={null}
        width={900}
        style={{ top: 20 }}
      >
        <Form
          form={profileForm}
          layout="vertical"
          onFinish={handleUpdateProfile}
        >
          <Tabs
            defaultActiveKey="basic"
            items={[
              {
                key: 'basic',
                label: 'Basic Information',
                children: (
                  <div>
                    <Row gutter={24}>
                      <Col span={24}>
                        <Form.Item label="Profile Image">
                          <div style={{ marginBottom: 16, textAlign: 'center' }}>
                            {profileImage ? (
                              <Avatar
                                size={120}
                                src={profileImage}
                                style={{ marginBottom: 16 }}
                              />
                            ) : (
                              <Avatar
                                size={120}
                                style={{ backgroundColor: '#1890ff', marginBottom: 16 }}
                              >
                                {agent?.name?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || 'A'}
                              </Avatar>
                            )}
                            <Upload
                              name="avatar"
                              listType="picture-card"
                              showUploadList={false}
                              beforeUpload={(file) => {
                                const isImage = file.type.startsWith('image/');
                                if (!isImage) {
                                  message.error('You can only upload image files!');
                                  return false;
                                }
                                const isLt2M = file.size / 1024 / 1024 < 2;
                                if (!isLt2M) {
                                  message.error('Image must be smaller than 2MB!');
                                  return false;
                                }
                                handleProfileImageUpload(file);
                                return false;
                              }}
                              accept="image/*"
                            >
                              <div>
                                {uploadingProfileImage ? (
                                  <LoadingOutlined />
                                ) : (
                                  <CloudUploadOutlined />
                                )}
                                <div style={{ marginTop: 8 }}>Upload</div>
                              </div>
                            </Upload>
                          </div>
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={24}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Name"
                          name="name"
                          rules={[{ required: true, message: 'Please enter your name' }]}
                        >
                          <Input placeholder="Enter your name" size="large" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Email"
                          name="email"
                        >
                          <Input disabled placeholder="Email cannot be changed" size="large" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={24}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Phone"
                          name="phone"
                        >
                          <Input placeholder="Enter your phone number" size="large" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Position/Title"
                          name="position"
                        >
                          <Input placeholder="e.g., Senior Real Estate Agent" size="large" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={24}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Location"
                          name="location"
                        >
                          <Input placeholder="e.g., Tokyo, Japan" size="large" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Region"
                          name="region"
                        >
                          <Input placeholder="e.g., Kanto" size="large" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item
                      label="Bio / About Me"
                      name="bio"
                      rules={[{ max: 1000, message: 'Bio must be less than 1000 characters' }]}
                    >
                      <Input.TextArea 
                        rows={6} 
                        placeholder="Tell us about yourself, your experience, and what makes you a great real estate agent..." 
                        showCount
                        maxLength={1000}
                      />
                    </Form.Item>
                  </div>
                )
              },
              {
                key: 'expertise',
                label: 'Expertise & Skills',
                children: (
                  <div>
                    <Form.Item
                      label="Specializations"
                      name="specializations"
                      tooltip="Enter your specializations separated by commas (e.g., Luxury Apartments, International Relocation, Investment Properties)"
                    >
                      <Input.TextArea 
                        rows={4} 
                        placeholder="Luxury Apartments, International Relocation, Investment Properties, Corporate Housing, Student Housing, Budget Options, Traditional Properties, Relocation Services"
                      />
                    </Form.Item>

                    <Form.Item
                      label="Languages"
                      name="languages"
                      tooltip="Enter languages you speak separated by commas (e.g., Japanese (Native), English (Fluent), Sinhala (Native))"
                    >
                      <Input.TextArea 
                        rows={3} 
                        placeholder="Japanese (Native), English (Fluent), Sinhala (Native)"
                      />
                    </Form.Item>

                    <Form.Item
                      label="Certifications"
                      name="certifications"
                      tooltip="Enter your certifications separated by commas"
                    >
                      <Input.TextArea 
                        rows={4} 
                        placeholder="Licensed Real Estate Agent (Japan), International Property Specialist, Luxury Home Marketing Specialist, Certified Relocation Professional"
                      />
                    </Form.Item>

                    <Form.Item
                      label="Years of Experience"
                      name="yearsExperience"
                    >
                      <InputNumber 
                        min={0} 
                        max={50} 
                        placeholder="Enter years of experience" 
                        style={{ width: '100%' }}
                        size="large"
                      />
                    </Form.Item>
                  </div>
                )
              },
              {
                key: 'stats',
                label: 'Statistics',
                children: (
                  <div>
                    <Row gutter={24}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Properties Sold"
                          name="propertiesSold"
                        >
                          <InputNumber 
                            min={0} 
                            placeholder="Number of properties sold" 
                            style={{ width: '100%' }}
                            size="large"
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Happy Clients"
                          name="happyClients"
                        >
                          <InputNumber 
                            min={0} 
                            placeholder="Number of happy clients" 
                            style={{ width: '100%' }}
                            size="large"
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={24}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Success Rate (%)"
                          name="successRate"
                        >
                          <InputNumber 
                            min={0} 
                            max={100} 
                            placeholder="Success rate percentage" 
                            style={{ width: '100%' }}
                            size="large"
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label="Rating"
                          name="rating"
                        >
                          <InputNumber 
                            min={0} 
                            max={5} 
                            step={0.1}
                            placeholder="Rating (0-5)" 
                            style={{ width: '100%' }}
                            size="large"
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </div>
                )
              }
            ]}
          />

          <Divider />

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button
                onClick={() => {
                  setProfileModalVisible(false);
                  profileForm.resetFields();
                }}
                size="large"
              >
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={updatingProfile}
                size="large"
              >
                Save Changes
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default AgentDashboard; 