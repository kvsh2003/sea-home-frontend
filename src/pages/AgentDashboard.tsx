import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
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
  DatePicker,
  Select,
  Input,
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
  notification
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
import apartmentService from '../services/apartmentService';
import propertyRequestService from '../services/propertyRequestService';
import agentPropertyRequestService from '../services/agentPropertyRequestService';
import agentService from '../services/agentService';
import agentApartmentService from '../services/agentApartmentService';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search, TextArea } = Input;
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Step } = Steps;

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
  additionalNotes: string;
  countryCode?: string;
  phoneNumber?: string;
  whatsappAvailable?: boolean;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  assignedAgent: string;
  createdAt: string;
  updatedAt: string;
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
  type: 'follow-up' | 'meeting' | 'property-viewing' | 'documentation' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  dueDate: string;
  clientId: string;
  clientName: string;
  propertyId?: string;
  propertyTitle?: string;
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

const AgentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { agent } = useAgentAuth();
  const { user } = useAuth();
  
  // State management
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDateRange, setSelectedDateRange] = useState<[string, string]>(['2024-01-01', '2024-12-31']);
  const [isMobile, setIsMobile] = useState(false);
  
  // Data states
  const [properties, setProperties] = useState<Property[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [propertyRequests, setPropertyRequests] = useState<PropertyRequest[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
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
  
  // Form states
  const [clientForm] = Form.useForm();
  const [taskForm] = Form.useForm();
  const [communicationForm] = Form.useForm();

  // Handle window resize for responsive design
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Load data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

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
      const clientsResponse = await agentService.getAgentClients();
      const clientsData = clientsResponse.success ? (clientsResponse.data || []) : [];
      setClients(clientsData);

      // Load property requests and filter by agent's clients
      // Fetch both regular property requests and homepage property requests
      const [requestsResponse, homepageRequestsResponse] = await Promise.allSettled([
        agentPropertyRequestService.getAllPropertyRequests(),
        axios.get(`${API_BASE_URL}/homepage-property-requests`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('seahome_agent_token') || localStorage.getItem('seahome_token')}`,
            'Content-Type': 'application/json',
          }
        }).then(res => ({ success: true, data: res.data.data || res.data })).catch(err => ({ success: false, error: err }))
      ]);
      
      let allRequests: any[] = [];
      
      // Add regular property requests
      if (requestsResponse.status === 'fulfilled' && requestsResponse.value.success) {
        const regularRequests = requestsResponse.value.data || [];
        allRequests = [...allRequests, ...regularRequests];
        console.log('📋 Regular property requests:', regularRequests.length);
      }
      
      // Add homepage property requests
      if (homepageRequestsResponse.status === 'fulfilled') {
        const homepageResponse = homepageRequestsResponse.value;
        if (homepageResponse.success && 'data' in homepageResponse) {
          const homepageRequests = homepageResponse.data || [];
          allRequests = [...allRequests, ...homepageRequests];
          console.log('🏠 Homepage property requests:', homepageRequests.length);
        }
      }
      
      console.log('📋 Total property requests:', allRequests.length);
      console.log('👥 Agent clients:', clientsData.length, clientsData.map(c => ({ id: c._id, email: c.email })));
      
      // Get client emails and IDs for filtering
      const clientEmails = clientsData.map(client => client.email?.toLowerCase()).filter(Boolean);
      const clientIds = clientsData.map(client => client._id?.toString()).filter(Boolean);
      
      console.log('🔍 Client emails for filtering:', clientEmails);
      console.log('🔍 Client IDs for filtering:', clientIds);
      
      // Filter property requests to only show those from agent's clients
      const filteredRequests = allRequests.filter((request: any) => {
        const requestEmail = request.customerEmail?.toLowerCase();
        const requestCustomerId = request.customerId?.toString();
        const requestCustomerUserId = request.customerUserId?.toString();
        
        const matchesEmail = requestEmail && clientEmails.includes(requestEmail);
        const matchesCustomerId = requestCustomerId && clientIds.includes(requestCustomerId);
        const matchesCustomerUserId = requestCustomerUserId && clientIds.includes(requestCustomerUserId);
        
        const isMatch = matchesEmail || matchesCustomerId || matchesCustomerUserId;
        
        if (isMatch) {
          console.log('✅ Match found:', {
            requestEmail,
            requestCustomerId,
            requestCustomerUserId,
            customerName: request.customerName
          });
        }
        
        return isMatch;
      });
      
      console.log(`🔍 Filtered ${allRequests.length} property requests to ${filteredRequests.length} from agent's ${clientsData.length} clients`);
      
      if (filteredRequests.length === 0 && allRequests.length > 0) {
        console.log('⚠️ No matches found. Sample request:', allRequests[0]);
        console.log('⚠️ Sample request fields:', {
          customerEmail: allRequests[0]?.customerEmail,
          customerId: allRequests[0]?.customerId,
          customerUserId: allRequests[0]?.customerUserId
        });
      }
      
      setPropertyRequests(filteredRequests);

      // Load agent tasks (handle 404 gracefully)
      const tasksResponse = await agentService.getAgentTasks();
      if (tasksResponse.success && tasksResponse.data) {
        setTasks(tasksResponse.data || []);
      } else {
        // Set empty array if endpoint doesn't exist
        console.log('Agent tasks endpoint not available');
        setTasks([]);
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
          <Button type="link" icon={<EyeOutlined />} size="small">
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
        <div>
          <div><DollarOutlined /> Budget: ¥{record.rentBudget || '0'}</div>
          <div><EnvironmentOutlined /> {record.city || 'N/A'}</div>
          <div>Layout: {record.layout || 'N/A'}</div>
          <div>Residents: {record.residents || 'N/A'}</div>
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
                  // Reload clients list
                  loadDashboardData();
                } else {
                  message.error(result.message || 'Failed to remove client');
                }
              } catch (error: any) {
                console.error('Error removing client:', error);
                message.error(error.message || 'Failed to remove client');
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
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Properties"
              value={agentStats.totalProperties}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Clients"
              value={agentStats.activeClients}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Pending Requests"
              value={agentStats.pendingRequests}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Completed Deals"
              value={agentStats.completedDeals}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Performance Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Performance Metrics" extra={<Button type="link">View Details</Button>}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="Monthly Revenue"
                  value={agentStats.monthlyRevenue}
                  prefix="¥"
                  suffix="K"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Conversion Rate"
                  value={agentStats.conversionRate * 100}
                  suffix="%"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Avg Response Time"
                  value={agentStats.averageResponseTime}
                  suffix="hours"
                  valueStyle={{ color: '#faad14' }}
                />
              </Col>
              <Col span={12}>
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
            <Timeline>
              <Timeline.Item dot={<CheckCircleOutlined style={{ color: '#52c41a' }} />}>
                <Text strong>Property viewing scheduled</Text>
                <br />
                <Text type="secondary">Client: John Doe • Property: Tokyo Apartment</Text>
                <br />
                <Text type="secondary">2 hours ago</Text>
              </Timeline.Item>
              <Timeline.Item dot={<MessageOutlined style={{ color: '#1890ff' }} />}>
                <Text strong>Communication sent</Text>
                <br />
                <Text type="secondary">Client: Jane Smith • Type: Email</Text>
                <br />
                <Text type="secondary">4 hours ago</Text>
              </Timeline.Item>
              <Timeline.Item dot={<UserOutlined style={{ color: '#faad14' }} />}>
                <Text strong>New client registered</Text>
                <br />
                <Text type="secondary">Client: Mike Johnson</Text>
                <br />
                <Text type="secondary">1 day ago</Text>
              </Timeline.Item>
            </Timeline>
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
        <Table
          columns={propertyColumns}
          dataSource={properties}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );

  // Property Requests tab
  const renderPropertyRequests = () => (
    <div>
      <Card
        title="Property Requests"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadDashboardData}>
              Refresh
            </Button>
          </Space>
        }
      >
        <Table
          columns={propertyRequestColumns}
          dataSource={propertyRequests}
          rowKey="_id"
          loading={loadingPropertyRequests}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );

  // Clients tab
  const renderClients = () => (
    <div>
      <Card
        title="My Clients"
        extra={
          <Space>
            <Button icon={<PlusOutlined />} type="primary" onClick={() => setClientModalVisible(true)}>
              Add Client
            </Button>
            <Button icon={<ExportOutlined />}>
              Export
            </Button>
          </Space>
        }
      >
        <Table
          columns={clientColumns}
          dataSource={clients}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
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
            <Button icon={<PlusOutlined />} type="primary" onClick={() => setTaskModalVisible(true)}>
              Add Task
            </Button>
            <Button icon={<CalendarOutlined />}>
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
        />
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
          <Card title="Performance Trends">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text type="secondary">Chart placeholder - Performance trends over time</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Client Distribution">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text type="secondary">Chart placeholder - Client distribution by status</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Property Performance">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text type="secondary">Chart placeholder - Property performance metrics</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Communication Analytics">
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text type="secondary">Chart placeholder - Communication effectiveness</Text>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // Settings tab
  const renderSettings = () => (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Profile Settings">
            <Form layout="vertical">
              <Form.Item label="Name">
                <Input defaultValue={agent?.name} />
              </Form.Item>
                              <Form.Item label="Email">
                  <Input defaultValue={agent?.email} />
              </Form.Item>
              <Form.Item label="Phone">
                <Input />
              </Form.Item>
              <Form.Item label="Bio">
                <TextArea rows={4} />
              </Form.Item>
              <Button type="primary">Save Changes</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Preferences">
            <Form layout="vertical">
              <Form.Item label="Notifications">
                <Switch defaultChecked />
              </Form.Item>
              <Form.Item label="Email Notifications">
                <Switch defaultChecked />
              </Form.Item>
              <Form.Item label="SMS Notifications">
                <Switch />
              </Form.Item>
              <Form.Item label="Language">
                <Select defaultValue="en">
                  <Option value="en">English</Option>
                  <Option value="ja">Japanese</Option>
                </Select>
              </Form.Item>
              <Button type="primary">Save Preferences</Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );

  return (
    <Layout className="agent-dashboard" style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ 
        background: '#fff', 
        padding: '12px 24px', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 'auto',
        minHeight: '64px',
        marginTop: 0,
        position: 'relative',
        zIndex: 10
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '0px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img 
                src="/logo-image.png" 
                alt="SeaHome Net Logo" 
                style={{ 
                  height: '34px'
                }}
              />
              <span 
                style={{ 
                  fontSize: '1.4rem', 
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  color: '#1890ff',
                  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  lineHeight: 1.2
                }}
              >
                SeaHome Net
              </span>
            </div>
            <div 
              style={{
                fontSize: '11px',
                color: '#8c8c8c',
                fontWeight: '500',
                letterSpacing: '0.2px',
                marginLeft: '46px'
              }}
            >
              Agent Dashboard
            </div>
          </div>
        </Link>
        <Space>
          <Badge count={3}>
            <Button type="text" icon={<BellOutlined />} size="large" />
          </Badge>
          <Avatar 
            size="large" 
            src={user?.avatar}
            style={{ backgroundColor: '#1890ff' }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </Avatar>
                          <Text strong>{agent?.name || user?.name}</Text>
        </Space>
      </Header>

      <Layout>
        <Sider width={250} style={{ background: '#fff', margin: '24px 0 24px 24px', borderRadius: 8 }}>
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
                Communications
              </Menu.Item>
              <Menu.Item key="analytics" icon={<BarChartOutlined />}>
                Analytics
              </Menu.Item>
              <Menu.Item key="settings" icon={<SettingOutlined />}>
                Settings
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

        <Content style={{ margin: '24px 24px 24px 0', padding: '24px', background: '#fff', borderRadius: 8 }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
            <TabPane tab="Overview" key="overview">
              {renderOverview()}
            </TabPane>
            <TabPane tab="Properties" key="properties">
              {renderProperties()}
            </TabPane>
            <TabPane tab="Property Requests" key="property-requests">
              {renderPropertyRequests()}
            </TabPane>
            <TabPane tab="Clients" key="clients">
              {renderClients()}
            </TabPane>
            <TabPane tab="Tasks" key="tasks">
              {renderTasks()}
            </TabPane>
            <TabPane tab="Communications" key="communications">
              {renderCommunications()}
            </TabPane>
            <TabPane tab="Analytics" key="analytics">
              {renderAnalytics()}
            </TabPane>
            <TabPane tab="Settings" key="settings">
              {renderSettings()}
            </TabPane>
          </Tabs>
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
        {selectedRequest && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Title level={4}>{selectedRequest.customerName}</Title>
                  <Text type="secondary">{selectedRequest.customerEmail}</Text>
                  <br />
                  <Space style={{ marginTop: 8 }}>
                    <Tag color={
                      selectedRequest.status === 'pending' ? 'blue' : 
                      selectedRequest.status === 'in-progress' ? 'orange' : 
                      selectedRequest.status === 'completed' ? 'green' : 'red'
                    }>
                      {selectedRequest.status?.replace('-', ' ').charAt(0).toUpperCase() + selectedRequest.status?.slice(1) || 'Pending'}
                    </Tag>
                    {selectedRequest.assignedAgent && (
                      <Tag color="green">Assigned</Tag>
                    )}
                  </Space>
                </Col>
              </Row>
            </Card>

            <Card size="small" style={{ marginBottom: 16 }}>
              <Title level={5}>Requirements</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text><DollarOutlined /> Budget: ¥{selectedRequest.rentBudget || '0'}</Text>
                <Text><EnvironmentOutlined /> City: {selectedRequest.city || 'N/A'}</Text>
                <Text>Layout: {selectedRequest.layout || 'N/A'}</Text>
                <Text>Residents: {selectedRequest.residents || 'N/A'}</Text>
                <Text>Move-in Date: {selectedRequest.moveInDate ? new Date(selectedRequest.moveInDate).toLocaleDateString() : 'N/A'}</Text>
                <Text>Japanese Level: {selectedRequest.japaneseLevel || 'N/A'}</Text>
                <Text>Visa Type: {selectedRequest.visaType || 'N/A'}</Text>
              </Space>
            </Card>

            <Card size="small" style={{ marginBottom: 16 }}>
              <Title level={5}>Additional Notes</Title>
              <Text>{selectedRequest.additionalNotes || 'No additional notes provided.'}</Text>
            </Card>

            <Card size="small">
              <Title level={5}>Actions</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                {!selectedRequest.assignedAgent ? (
                  <Button 
                    type="primary" 
                    block
                    icon={<TrophyOutlined />}
                    onClick={() => {
                      handleGetBusiness(selectedRequest);
                      setRequestDetailVisible(false);
                    }}
                  >
                    Get Business
                  </Button>
                ) : selectedRequest.assignedAgent === agent?.id ? (
                  <Button 
                    type="primary" 
                    block
                    icon={<MessageOutlined />}
                    onClick={() => {
                      handleStartChat(selectedRequest);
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
        )}
      </Drawer>

      {/* Client View Modal */}
      <Modal
        title="Client Details"
        open={clientViewModalVisible}
        onCancel={() => {
          setClientViewModalVisible(false);
          setSelectedClient(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setClientViewModalVisible(false);
            setSelectedClient(null);
          }}>
            Close
          </Button>
        ]}
        width={600}
      >
        {selectedClient && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Title level={4}>Client Information</Title>
              <Descriptions column={1} bordered>
                <Descriptions.Item label="User ID">
                  <Text code copyable style={{ fontSize: '14px' }}>
                    {selectedClient._id}
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="Name">
                  <Text strong>{selectedClient.name}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  <Text>{selectedClient.email}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Phone">
                  <Text>{selectedClient.phone || <Text type="secondary">-</Text>}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Visa Type">
                  <Text>{selectedClient.visaType || <Text type="secondary">-</Text>}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <Tag color={
                    selectedClient.status === 'pending' ? 'orange' :
                    selectedClient.status === 'in-progress' ? 'blue' :
                    selectedClient.status === 'done' ? 'green' : 'default'
                  }>
                    {selectedClient.status ? selectedClient.status.replace('-', ' ').charAt(0).toUpperCase() + selectedClient.status.slice(1) : 'Pending'}
                  </Tag>
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </div>
        )}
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
              const result = await agentService.createClientAccount({
                name: values.name,
                email: values.email,
                password: values.password,
                phone: values.phone,
                visaType: values.visaType
              });

              if (result.success) {
                message.success('Client account created successfully!');
                setClientModalVisible(false);
                clientForm.resetFields();
                // Reload clients list
                loadDashboardData();
              } else {
                message.error(result.message || 'Failed to create client account');
              }
            } catch (error: any) {
              console.error('Error creating client account:', error);
              message.error(error.message || 'Failed to create client account');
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
        onCancel={() => setTaskModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form layout="vertical">
          <Form.Item label="Task Title" required>
            <Input />
          </Form.Item>
          <Form.Item label="Description">
            <TextArea rows={3} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Type">
                <Select>
                  <Option value="follow-up">Follow-up</Option>
                  <Option value="meeting">Meeting</Option>
                  <Option value="property-viewing">Property Viewing</Option>
                  <Option value="documentation">Documentation</Option>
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
          <Form.Item label="Due Date">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary">Add Task</Button>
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
    </Layout>
  );
};

export default AgentDashboard; 