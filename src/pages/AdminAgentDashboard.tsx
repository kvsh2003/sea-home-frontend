import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeImageUrl } from '../utils/imageUrl';
import { 
  Layout, 
  Row, 
  Col, 
  Card, 
  Table, 
  Button, 
  Space, 
  Typography, 
  Tag, 
  Input, 
  Select, 
  Modal, 
  Form, 
  Avatar, 
  Statistic, 
  Progress, 
  Badge, 
  List, 
  Divider,
  Tabs,
  Tooltip,
  Popconfirm,
  message,
  DatePicker,
  InputNumber,
  Switch,
  Rate,
  Drawer,
  Timeline,
  Dropdown,
  Menu,
  Alert,
  Descriptions,
  Image,
  Upload,
  Transfer
} from 'antd';
import { useNavigate, Link } from 'react-router-dom';
import { 
  UserAddOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  DollarOutlined,
  HomeOutlined,
  BarChartOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  StarOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  TrophyOutlined,
  UploadOutlined,
  DownloadOutlined,
  PlusOutlined,
  FilterOutlined,
  ReloadOutlined,
  SettingOutlined,
  BankOutlined,
  CreditCardOutlined,
  FileTextOutlined,
  MessageOutlined,
  NotificationOutlined,
  UserOutlined,
  ApartmentOutlined,
  LineChartOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../config/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

// Interfaces
interface Agent {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone?: string;
  agentId: string;
  role: 'agent';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  department?: 'sales' | 'rentals' | 'management' | 'support';
  status: 'active' | 'inactive' | 'suspended';
  hireDate?: string;
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    routingNumber: string;
    accountHolderName: string;
  };
  documents?: {
    resume?: string;
    idCard?: string;
    license?: string;
    contract?: string;
  };
  performance?: {
    totalDeals: number;
    totalRevenue: number;
    customerRating: number;
    responseTime: number;
    conversionRate: number;
  };
  currentSalary?: {
    baseSalary: number;
    commission: number;
    bonuses: number;
    lastUpdated: string;
  };
  commissionRate?: number;
  specialties?: string[];
  languages?: string[];
  workingHours?: {
    monday: { start: string; end: string; };
    tuesday: { start: string; end: string; };
    wednesday: { start: string; end: string; };
    thursday: { start: string; end: string; };
    friday: { start: string; end: string; };
    saturday: { start: string; end: string; };
    sunday: { start: string; end: string; };
  };
}

interface AgentSalary {
  _id: string;
  agentId: string;
  agentName: string;
  baseSalary: number;
  commission: number;
  bonuses: number;
  deductions: number;
  totalSalary: number;
  month: string;
  year: number;
  status: 'pending' | 'paid' | 'disputed';
  paymentDate?: string;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash';
  notes?: string;
  commissionDetails?: {
    propertyDeals: number;
    rentalDeals: number;
    salesDeals: number;
    totalCommission: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface AgentProperty {
  _id: string;
  title: string;
  location: string;
  rent: number;
  deposit: number;
  size: number;
  layout: string;
  status: 'active' | 'rented' | 'pending';
  assignedAgent: string;
  createdAt: string;
  images: string[];
  company: string;
  inquiries: number;
  views: number;
}

interface AgentPerformance {
  agentId: string;
  agentName: string;
  totalProperties: number;
  totalDeals: number;
  totalRevenue: number;
  avgResponseTime: number;
  customerRating: number;
  conversionRate: number;
  monthlyTargets: {
    month: string;
    target: number;
    achieved: number;
    percentage: number;
  }[];
  recentActivities: {
    date: string;
    action: string;
    details: string;
    type: 'success' | 'warning' | 'info';
  }[];
}

const AdminAgentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  
  // State variables
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentSalaries, setAgentSalaries] = useState<AgentSalary[]>([]);
  const [agentProperties, setAgentProperties] = useState<AgentProperty[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('agents');
  
  // Agent management states
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [agentModalVisible, setAgentModalVisible] = useState(false);
  const [agentDrawerVisible, setAgentDrawerVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  
  // Salary management states
  const [salaryModalVisible, setSalaryModalVisible] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState<AgentSalary | null>(null);
  const [salaryForm] = Form.useForm();
  
  // Performance states
  const [performanceDrawerVisible, setPerformanceDrawerVisible] = useState(false);
  const [selectedPerformance, setSelectedPerformance] = useState<AgentPerformance | null>(null);
  
  // Forms
  const [agentForm] = Form.useForm();
  const [filterForm] = Form.useForm();

  // Load data on component mount
  useEffect(() => {
    if (isAuthenticated && user && !authLoading) {
      loadAllData();
    }
  }, [isAuthenticated, user, authLoading]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadAgents(),
        loadAgentSalaries(),
        loadAgentProperties()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAgents = async () => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        console.warn('No authentication token found');
        return;
      }

      // Use the /users/agents endpoint which returns all agents
      const response = await fetch(`${API_BASE_URL}/users/agents`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // If 401, try without auth token (fallback)
        if (response.status === 401) {
          console.warn('Unauthorized, trying without token...');
          const publicResponse = await fetch(`${API_BASE_URL}/users/agents`, {
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (publicResponse.ok) {
            const publicData = await publicResponse.json();
            if (publicData.success && publicData.data) {
              setAgents(publicData.data || []);
              return;
            }
          }
        }
        throw new Error(`Failed to fetch agents: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      if (data.success && data.data) {
        // Transform the data to match the Agent interface
        const transformedAgents = data.data.map((agent: any) => ({
          _id: agent._id || agent.id,
          id: agent._id || agent.id,
          agentId: agent._id || agent.id || agent.agentId || `AGENT-${Date.now()}`,
          name: agent.name || 'Unknown',
          email: agent.email || '',
          phone: agent.phone || '',
          role: 'agent' as const,
          department: (agent.department || 'sales') as 'sales' | 'rentals' | 'management' | 'support',
          status: (agent.isVerified ? 'active' : 'inactive') as 'active' | 'inactive' | 'suspended',
          isVerified: agent.isVerified || false,
          avatar: agent.avatar || agent.image || '',
          specialties: agent.specializations || agent.specialties || [],
          createdAt: agent.createdAt ? new Date(agent.createdAt).toISOString() : new Date().toISOString(),
          updatedAt: agent.updatedAt ? new Date(agent.updatedAt).toISOString() : new Date().toISOString(),
        }));
        setAgents(transformedAgents);
      } else {
        setAgents([]);
      }
    } catch (error) {
      console.error('Error loading agents:', error);
      message.error('Failed to load agents. Please try again.');
      setAgents([]);
    }
  };

  const loadAgentSalaries = async () => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/admin/agent-salaries`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAgentSalaries(data.data || []);
        }
      }
    } catch (error) {
      console.error('Error loading agent salaries:', error);
    }
  };

  const loadAgentProperties = async () => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/admin/agent-properties`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAgentProperties(data.data || []);
        }
      }
    } catch (error) {
      console.error('Error loading agent properties:', error);
    }
  };

  // Agent CRUD operations
  const handleCreateAgent = () => {
    setSelectedAgent(null);
    setIsEditMode(false);
    agentForm.resetFields();
    setAgentModalVisible(true);
  };

  const handleEditAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsEditMode(true);
    agentForm.setFieldsValue({
      name: agent.name,
      email: agent.email,
      phone: agent.phone,
      department: agent.department,
      status: agent.status,
      baseSalary: agent.currentSalary?.baseSalary,
      commissionRate: agent.commissionRate,
      specialties: agent.specialties,
      languages: agent.languages,
      address: agent.address,
      emergencyContact: agent.emergencyContact,
      hireDate: agent.hireDate ? dayjs(agent.hireDate) : undefined
    });
    setAgentModalVisible(true);
  };

  const handleDeleteAgent = async (agentId: string) => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/admin/agents/${agentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        message.success('Agent deleted successfully');
        loadAgents();
      } else {
        message.error('Failed to delete agent');
      }
    } catch (error) {
      console.error('Error deleting agent:', error);
      message.error('Failed to delete agent');
    }
  };

  const handleAgentSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const url = isEditMode 
        ? `${API_BASE_URL}/admin/agents/${selectedAgent?._id}`
        : `${API_BASE_URL}/admin/agents`;
      
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          hireDate: values.hireDate ? values.hireDate.toISOString() : undefined
        }),
      });

      if (response.ok) {
        message.success(`Agent ${isEditMode ? 'updated' : 'created'} successfully`);
        setAgentModalVisible(false);
        loadAgents();
      } else {
        message.error(`Failed to ${isEditMode ? 'update' : 'create'} agent`);
      }
    } catch (error) {
      console.error('Error saving agent:', error);
      message.error(`Failed to ${isEditMode ? 'update' : 'create'} agent`);
    }
  };

  const handleViewAgentDetails = (agent: Agent) => {
    setSelectedAgent(agent);
    setAgentDrawerVisible(true);
  };

  const handleToggleAgentStatus = async (agentId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/admin/agents/${agentId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        message.success(`Agent status updated to ${newStatus}`);
        loadAgents();
      } else {
        message.error('Failed to update agent status');
      }
    } catch (error) {
      console.error('Error updating agent status:', error);
      message.error('Failed to update agent status');
    }
  };

  const handleVerifyAgent = async (agentId: string, verified: boolean) => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/admin/agents/${agentId}/verify`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isVerified: verified }),
      });

      if (response.ok) {
        message.success(`Agent ${verified ? 'verified' : 'unverified'} successfully`);
        loadAgents();
      } else {
        message.error('Failed to update agent verification');
      }
    } catch (error) {
      console.error('Error updating agent verification:', error);
      message.error('Failed to update agent verification');
    }
  };

  // Salary management functions
  const handleCreateSalary = () => {
    setSelectedSalary(null);
    salaryForm.resetFields();
    setSalaryModalVisible(true);
  };

  const handleEditSalary = (salary: AgentSalary) => {
    setSelectedSalary(salary);
    salaryForm.setFieldsValue({
      agentId: salary.agentId,
      baseSalary: salary.baseSalary,
      commission: salary.commission,
      bonuses: salary.bonuses,
      deductions: salary.deductions,
      month: salary.month,
      year: salary.year,
      paymentMethod: salary.paymentMethod,
      notes: salary.notes
    });
    setSalaryModalVisible(true);
  };

  const handleSalarySubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const totalSalary = (values.baseSalary || 0) + (values.commission || 0) + (values.bonuses || 0) - (values.deductions || 0);

      const url = selectedSalary 
        ? `${API_BASE_URL}/admin/agent-salaries/${selectedSalary._id}`
        : `${API_BASE_URL}/admin/agent-salaries`;
      
      const method = selectedSalary ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          totalSalary,
          status: 'pending'
        }),
      });

      if (response.ok) {
        message.success(`Salary ${selectedSalary ? 'updated' : 'created'} successfully`);
        setSalaryModalVisible(false);
        loadAgentSalaries();
      } else {
        message.error(`Failed to ${selectedSalary ? 'update' : 'create'} salary`);
      }
    } catch (error) {
      console.error('Error saving salary:', error);
      message.error(`Failed to ${selectedSalary ? 'update' : 'create'} salary`);
    }
  };

  const handleMarkSalaryPaid = async (salaryId: string) => {
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/admin/agent-salaries/${salaryId}/mark-paid`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'paid',
          paymentDate: new Date().toISOString()
        }),
      });

      if (response.ok) {
        message.success('Salary marked as paid');
        loadAgentSalaries();
      } else {
        message.error('Failed to update salary status');
      }
    } catch (error) {
      console.error('Error updating salary status:', error);
      message.error('Failed to update salary status');
    }
  };

  // Performance tracking
  const handleViewPerformance = (agent: Agent) => {
    // TODO: Fetch real performance data from API
    const mockPerformance: AgentPerformance = {
      agentId: agent._id,
      agentName: agent.name,
      totalProperties: Math.floor(Math.random() * 50) + 10,
      totalDeals: Math.floor(Math.random() * 30) + 5,
      totalRevenue: Math.floor(Math.random() * 500000) + 100000,
      avgResponseTime: Math.floor(Math.random() * 60) + 5,
      customerRating: Number((Math.random() * 2 + 3).toFixed(1)),
      conversionRate: Number((Math.random() * 30 + 10).toFixed(1)),
      monthlyTargets: [
        { month: 'Jan', target: 10, achieved: 8, percentage: 80 },
        { month: 'Feb', target: 12, achieved: 15, percentage: 125 },
        { month: 'Mar', target: 15, achieved: 12, percentage: 80 },
        { month: 'Apr', target: 10, achieved: 18, percentage: 180 },
      ],
      recentActivities: [
        { date: '2024-01-15', action: 'Property Listed', details: 'Listed new apartment in Shibuya', type: 'success' },
        { date: '2024-01-14', action: 'Deal Closed', details: 'Closed rental deal for ¥180,000/month', type: 'success' },
        { date: '2024-01-13', action: 'Client Meeting', details: 'Met with potential client', type: 'info' },
        { date: '2024-01-12', action: 'Follow-up', details: 'Followed up on pending inquiry', type: 'warning' },
      ]
    };

    setSelectedPerformance(mockPerformance);
    setPerformanceDrawerVisible(true);
  };

  // Filter and search functions
  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.agentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || agent.status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || agent.department === departmentFilter;
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  // Table columns
  const agentColumns = [
    {
      title: 'Agent',
      key: 'agent',
      render: (_: any, record: Agent) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Avatar size={40} src={record.avatar}>
            {record.name.charAt(0).toUpperCase()}
          </Avatar>
          <div>
            <div style={{ fontWeight: 'bold' }}>{record.name}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.agentId}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.email}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      render: (department: string) => (
        <Tag color={
          department === 'sales' ? 'blue' :
          department === 'rentals' ? 'green' :
          department === 'management' ? 'purple' : 'orange'
        }>
          {department ? department.charAt(0).toUpperCase() + department.slice(1) : 'Not Set'}
        </Tag>
      )
    },
    {
      title: 'Status',
      key: 'status',
      render: (_: any, record: Agent) => (
        <Space direction="vertical" size={4}>
          <Tag color={record.status === 'active' ? 'green' : record.status === 'inactive' ? 'orange' : 'red'}>
            {record.status?.charAt(0).toUpperCase() + record.status?.slice(1) || 'Active'}
          </Tag>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {record.isVerified ? (
              <Tag icon={<CheckCircleOutlined />} color="success">Verified</Tag>
            ) : (
              <Tag icon={<ClockCircleOutlined />} color="warning">Pending</Tag>
            )}
          </div>
        </Space>
      )
    },
    {
      title: 'Performance',
      key: 'performance',
      render: (_: any, record: Agent) => (
        <Space direction="vertical" size={4}>
          <div style={{ fontSize: '12px' }}>
            <StarOutlined style={{ color: '#faad14' }} /> 
            {record.performance?.customerRating?.toFixed(1) || '4.5'}/5
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.performance?.totalDeals || Math.floor(Math.random() * 20) + 5} deals
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            ¥{(record.performance?.totalRevenue || Math.floor(Math.random() * 500000) + 100000).toLocaleString()}
          </div>
        </Space>
      )
    },
    {
      title: 'Salary',
      key: 'salary',
      render: (_: any, record: Agent) => (
        <Space direction="vertical" size={4}>
          <div style={{ fontWeight: 'bold' }}>
            ¥{(record.currentSalary?.baseSalary || 300000).toLocaleString()}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Commission: {record.commissionRate || 5}%
          </div>
        </Space>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Agent) => (
        <Space wrap>
          <Tooltip title="View Details">
            <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewAgentDetails(record)} />
          </Tooltip>
          <Tooltip title="Edit Agent">
            <Button type="link" icon={<EditOutlined />} onClick={() => handleEditAgent(record)} />
          </Tooltip>
          <Tooltip title="View Performance">
            <Button type="link" icon={<BarChartOutlined />} onClick={() => handleViewPerformance(record)} />
          </Tooltip>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'toggle-status',
                  label: record.status === 'active' ? 'Deactivate' : 'Activate',
                  onClick: () => handleToggleAgentStatus(record._id, record.status)
                },
                {
                  key: 'verify',
                  label: record.isVerified ? 'Unverify' : 'Verify',
                  onClick: () => handleVerifyAgent(record._id, !record.isVerified)
                },
                {
                  type: 'divider' as const
                },
                {
                  key: 'delete',
                  label: 'Delete',
                  danger: true,
                  onClick: () => {
                    Modal.confirm({
                      title: 'Delete Agent',
                      content: `Are you sure you want to delete ${record.name}?`,
                      onOk: () => handleDeleteAgent(record._id)
                    });
                  }
                }
              ]
            }}
            trigger={['click']}
          >
            <Button type="link" icon={<SettingOutlined />} />
          </Dropdown>
        </Space>
      )
    }
  ];

  const salaryColumns = [
    {
      title: 'Agent',
      key: 'agent',
      render: (_: any, record: AgentSalary) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{record.agentName}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.agentId}</div>
        </div>
      )
    },
    {
      title: 'Period',
      key: 'period',
      render: (_: any, record: AgentSalary) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{record.month} {record.year}</div>
        </div>
      )
    },
    {
      title: 'Base Salary',
      dataIndex: 'baseSalary',
      key: 'baseSalary',
      render: (amount: number) => `¥${amount?.toLocaleString() || '0'}`
    },
    {
      title: 'Commission',
      dataIndex: 'commission',
      key: 'commission',
      render: (amount: number) => `¥${amount?.toLocaleString() || '0'}`
    },
    {
      title: 'Bonuses',
      dataIndex: 'bonuses',
      key: 'bonuses',
      render: (amount: number) => `¥${amount?.toLocaleString() || '0'}`
    },
    {
      title: 'Total',
      dataIndex: 'totalSalary',
      key: 'totalSalary',
      render: (amount: number) => (
        <div style={{ fontWeight: 'bold', color: '#52c41a' }}>
          ¥{amount?.toLocaleString() || '0'}
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={
          status === 'paid' ? 'green' :
          status === 'pending' ? 'orange' : 'red'
        }>
          {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Pending'}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: AgentSalary) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEditSalary(record)}>
            Edit
          </Button>
          {record.status !== 'paid' && (
            <Button 
              type="link" 
              icon={<CheckCircleOutlined />} 
              onClick={() => handleMarkSalaryPaid(record._id)}
            >
              Mark Paid
            </Button>
          )}
        </Space>
      )
    }
  ];

  // Generate mock statistics
  const totalAgents = agents.length;
  const activeAgents = agents.filter(a => a.status === 'active').length;
  const verifiedAgents = agents.filter(a => a.isVerified).length;
  const totalSalaryThisMonth = agentSalaries
    .filter(s => s.month === new Date().toLocaleString('default', { month: 'long' }) && s.year === new Date().getFullYear())
    .reduce((sum, s) => sum + (s.totalSalary || 0), 0);

  if (authLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '16px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Header style={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        padding: '0 24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img 
                  src="/sea-home/SeaHomeNet Detective Mascot Logo.png" 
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
                    color: '#667eea',
                    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                    lineHeight: 1.2,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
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
                Agent Management Dashboard
              </div>
            </div>
          </Link>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={loadAllData}
              loading={loading}
            >
              Refresh
            </Button>
            <Button 
              type="primary"
              icon={<UserAddOutlined />}
              onClick={handleCreateAgent}
              style={{ 
                borderRadius: 8,
                background: 'linear-gradient(135deg, #52c41a, #73d13d)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(82, 196, 26, 0.3)',
                height: 40,
                fontWeight: 600
              }}
            >
              Add New Agent
            </Button>
          </Space>
        </div>
      </Header>

      <Content style={{ margin: '24px', padding: 0 }}>
        {/* Statistics Cards */}
        <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card style={{ 
              borderRadius: 16, 
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ borderTop: '4px solid #1890ff', borderRadius: '2px', marginTop: '-16px', marginBottom: '16px' }}></div>
              <Statistic
                title={<span style={{ fontSize: '14px', fontWeight: 600, color: '#666' }}>Total Agents</span>}
                value={totalAgents}
                prefix={<TeamOutlined style={{ color: '#1890ff', fontSize: 20 }} />}
                valueStyle={{ fontSize: '28px', fontWeight: 700, color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ 
              borderRadius: 16, 
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ borderTop: '4px solid #52c41a', borderRadius: '2px', marginTop: '-16px', marginBottom: '16px' }}></div>
              <Statistic
                title={<span style={{ fontSize: '14px', fontWeight: 600, color: '#666' }}>Active Agents</span>}
                value={activeAgents}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />}
                valueStyle={{ fontSize: '28px', fontWeight: 700, color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ 
              borderRadius: 16, 
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ borderTop: '4px solid #faad14', borderRadius: '2px', marginTop: '-16px', marginBottom: '16px' }}></div>
              <Statistic
                title={<span style={{ fontSize: '14px', fontWeight: 600, color: '#666' }}>Verified Agents</span>}
                value={verifiedAgents}
                prefix={<StarOutlined style={{ color: '#faad14', fontSize: 20 }} />}
                valueStyle={{ fontSize: '28px', fontWeight: 700, color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ 
              borderRadius: 16, 
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ borderTop: '4px solid #722ed1', borderRadius: '2px', marginTop: '-16px', marginBottom: '16px' }}></div>
              <Statistic
                title={<span style={{ fontSize: '14px', fontWeight: 600, color: '#666' }}>Monthly Salary</span>}
                value={totalSalaryThisMonth}
                prefix={<DollarOutlined style={{ color: '#722ed1', fontSize: 20 }} />}
                valueStyle={{ fontSize: '28px', fontWeight: 700, color: '#722ed1' }}
                formatter={(value) => `¥${Number(value).toLocaleString()}`}
              />
            </Card>
          </Col>
        </Row>

        {/* Main Content Tabs */}
        <Card style={{ 
          borderRadius: 16,
          border: 'none',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          overflow: 'hidden'
        }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            style={{ padding: '16px' }}
            tabBarStyle={{
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 12,
              padding: '8px',
              backdropFilter: 'blur(5px)',
              marginBottom: '24px'
            }}
            items={[
              {
                key: 'agents',
                label: (
                  <span style={{ fontWeight: 500 }}>
                    <TeamOutlined /> Agents ({filteredAgents.length})
                  </span>
                ),
                children: (
                  <div>
                    {/* Filters */}
                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                      <Col span={8}>
                        <Input
                          placeholder="Search agents..."
                          prefix={<SearchOutlined />}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </Col>
                      <Col span={6}>
                        <Select
                          placeholder="Filter by status"
                          value={statusFilter}
                          onChange={setStatusFilter}
                          style={{ width: '100%' }}
                        >
                          <Option value="all">All Status</Option>
                          <Option value="active">Active</Option>
                          <Option value="inactive">Inactive</Option>
                          <Option value="suspended">Suspended</Option>
                        </Select>
                      </Col>
                      <Col span={6}>
                        <Select
                          placeholder="Filter by department"
                          value={departmentFilter}
                          onChange={setDepartmentFilter}
                          style={{ width: '100%' }}
                        >
                          <Option value="all">All Departments</Option>
                          <Option value="sales">Sales</Option>
                          <Option value="rentals">Rentals</Option>
                          <Option value="management">Management</Option>
                          <Option value="support">Support</Option>
                        </Select>
                      </Col>
                      <Col span={4}>
                        <Button icon={<FilterOutlined />} onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('all');
                          setDepartmentFilter('all');
                        }}>
                          Clear
                        </Button>
                      </Col>
                    </Row>

                    {/* Agents Table */}
                    <Table
                      dataSource={filteredAgents}
                      columns={agentColumns}
                      loading={loading}
                      rowKey="_id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} agents`,
                      }}
                      scroll={{ x: 1200 }}
                    />
                  </div>
                )
              },
              {
                key: 'salaries',
                label: (
                  <span style={{ fontWeight: 500 }}>
                    <BankOutlined /> Salaries ({agentSalaries.length})
                  </span>
                ),
                children: (
                  <div>
                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                      <Col span={20}>
                        <Alert
                          message="Salary Management"
                          description="Manage agent salaries, commissions, and bonuses. All salary calculations are based on base salary + commission + bonuses - deductions."
                          type="info"
                          showIcon
                          style={{ borderRadius: 8 }}
                        />
                      </Col>
                      <Col span={4}>
                        <Button 
                          type="primary" 
                          icon={<PlusOutlined />}
                          onClick={handleCreateSalary}
                          style={{ width: '100%' }}
                        >
                          Add Salary
                        </Button>
                      </Col>
                    </Row>

                    <Table
                      dataSource={agentSalaries}
                      columns={salaryColumns}
                      loading={loading}
                      rowKey="_id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} salary records`,
                      }}
                    />
                  </div>
                )
              },
              {
                key: 'properties',
                label: (
                  <span style={{ fontWeight: 500 }}>
                    <ApartmentOutlined /> Agent Properties ({agentProperties.length})
                  </span>
                ),
                children: (
                  <div>
                    <Alert
                      message="Agent Properties"
                      description="View and manage properties assigned to agents. Properties are automatically assigned based on location and agent specialties."
                      type="info"
                      showIcon
                      style={{ marginBottom: 16, borderRadius: 8 }}
                    />
                    
                    {/* Property assignment and management would go here */}
                    <Row gutter={[16, 16]}>
                      {agentProperties.map((property) => (
                        <Col span={8} key={property._id}>
                          <Card
                            hoverable
                            style={{ borderRadius: 12 }}
                            cover={
                              property.images?.length > 0 ? (
                                <Image
                                  alt={property.title || 'Property'}
                                  src={normalizeImageUrl(property.images[0])}
                                  style={{ height: 200, objectFit: 'cover' }}
                                />
                              ) : (
                                <div style={{ 
                                  height: 200, 
                                  backgroundColor: '#f5f5f5',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}>
                                  <ApartmentOutlined style={{ fontSize: 48, color: '#ccc' }} />
                                </div>
                              )
                            }
                          >
                            <Card.Meta
                              title={property.title || 'Untitled Property'}
                              description={
                                <div>
                                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
                                    {property.location}
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 'bold', color: '#52c41a' }}>
                                      ¥{property.rent.toLocaleString()}/month
                                    </span>
                                    <Tag color={
                                      property.status === 'active' ? 'green' :
                                      property.status === 'rented' ? 'blue' : 'orange'
                                    }>
                                      {property.status}
                                    </Tag>
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                                    {property.size}㎡ • {property.layout}
                                  </div>
                                </div>
                              }
                            />
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )
              }
            ]}
          />
        </Card>
      </Content>

      {/* Agent Modal */}
      <Modal
        title={isEditMode ? 'Edit Agent' : 'Create New Agent'}
        open={agentModalVisible}
        onCancel={() => setAgentModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={agentForm}
          layout="vertical"
          onFinish={handleAgentSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Full Name"
                name="name"
                rules={[{ required: true, message: 'Please enter agent name' }]}
              >
                <Input placeholder="Enter full name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: 'Please enter email' },
                  { type: 'email', message: 'Please enter valid email' }
                ]}
              >
                <Input placeholder="Enter email" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Phone"
                name="phone"
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Department"
                name="department"
                rules={[{ required: true, message: 'Please select department' }]}
              >
                <Select placeholder="Select department">
                  <Option value="sales">Sales</Option>
                  <Option value="rentals">Rentals</Option>
                  <Option value="management">Management</Option>
                  <Option value="support">Support</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select status">
                  <Option value="active">Active</Option>
                  <Option value="inactive">Inactive</Option>
                  <Option value="suspended">Suspended</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Hire Date"
                name="hireDate"
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Base Salary (¥)"
                name="baseSalary"
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  placeholder="Enter base salary"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Commission Rate (%)"
                name="commissionRate"
              >
                <InputNumber
                  min={0}
                  max={100}
                  style={{ width: '100%' }}
                  placeholder="Enter commission rate"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Address"
            name="address"
          >
            <TextArea rows={2} placeholder="Enter address" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Specialties"
                name="specialties"
              >
                <Select
                  mode="tags"
                  placeholder="Enter specialties"
                  tokenSeparators={[',']}
                >
                  <Option value="residential">Residential</Option>
                  <Option value="commercial">Commercial</Option>
                  <Option value="luxury">Luxury</Option>
                  <Option value="budget">Budget</Option>
                  <Option value="international">International</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Languages"
                name="languages"
              >
                <Select
                  mode="tags"
                  placeholder="Enter languages"
                  tokenSeparators={[',']}
                >
                  <Option value="japanese">Japanese</Option>
                  <Option value="english">English</Option>
                  <Option value="chinese">Chinese</Option>
                  <Option value="korean">Korean</Option>
                  <Option value="spanish">Spanish</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {isEditMode ? 'Update Agent' : 'Create Agent'}
              </Button>
              <Button onClick={() => setAgentModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Salary Modal */}
      <Modal
        title={selectedSalary ? 'Edit Salary' : 'Create Salary Record'}
        open={salaryModalVisible}
        onCancel={() => setSalaryModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={salaryForm}
          layout="vertical"
          onFinish={handleSalarySubmit}
        >
          <Form.Item
            label="Select Agent"
            name="agentId"
            rules={[{ required: true, message: 'Please select an agent' }]}
          >
            <Select placeholder="Select agent" showSearch optionFilterProp="children">
              {agents.map(agent => (
                <Option key={agent._id} value={agent._id}>
                  {agent.name} ({agent.agentId})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Month"
                name="month"
                rules={[{ required: true, message: 'Please select month' }]}
              >
                <Select placeholder="Select month">
                  {['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December']
                    .map(month => (
                      <Option key={month} value={month}>{month}</Option>
                    ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Year"
                name="year"
                rules={[{ required: true, message: 'Please enter year' }]}
              >
                <InputNumber
                  min={2020}
                  max={2030}
                  style={{ width: '100%' }}
                  placeholder="Enter year"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Base Salary (¥)"
                name="baseSalary"
                rules={[{ required: true, message: 'Please enter base salary' }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  placeholder="Enter base salary"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Commission (¥)"
                name="commission"
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  placeholder="Enter commission"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Bonuses (¥)"
                name="bonuses"
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  placeholder="Enter bonuses"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Deductions (¥)"
                name="deductions"
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  placeholder="Enter deductions"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Payment Method"
            name="paymentMethod"
          >
            <Select placeholder="Select payment method">
              <Option value="bank_transfer">Bank Transfer</Option>
              <Option value="check">Check</Option>
              <Option value="cash">Cash</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Notes"
            name="notes"
          >
            <TextArea rows={3} placeholder="Enter any notes" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {selectedSalary ? 'Update Salary' : 'Create Salary'}
              </Button>
              <Button onClick={() => setSalaryModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Agent Details Drawer */}
      <Drawer
        title="Agent Details"
        placement="right"
        onClose={() => setAgentDrawerVisible(false)}
        open={agentDrawerVisible}
        width={700}
      >
        {selectedAgent && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Avatar size={80} src={selectedAgent.avatar}>
                {selectedAgent.name.charAt(0).toUpperCase()}
              </Avatar>
              <Title level={4} style={{ margin: '16px 0 8px' }}>{selectedAgent.name}</Title>
              <Text type="secondary">{selectedAgent.email}</Text>
              <div style={{ margin: '16px 0' }}>
                <Space>
                  <Tag color={selectedAgent.status === 'active' ? 'green' : 'orange'}>
                    {selectedAgent.status?.charAt(0).toUpperCase() + selectedAgent.status?.slice(1)}
                  </Tag>
                  {selectedAgent.isVerified ? (
                    <Tag icon={<CheckCircleOutlined />} color="success">Verified</Tag>
                  ) : (
                    <Tag icon={<ClockCircleOutlined />} color="warning">Pending</Tag>
                  )}
                </Space>
              </div>
            </div>

            <Descriptions column={2} bordered>
              <Descriptions.Item label="Agent ID">{selectedAgent.agentId}</Descriptions.Item>
              <Descriptions.Item label="Department">
                <Tag color="blue">{selectedAgent.department || 'Not Set'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Phone">{selectedAgent.phone || 'Not provided'}</Descriptions.Item>
              <Descriptions.Item label="Join Date">
                {selectedAgent.createdAt ? dayjs(selectedAgent.createdAt).format('MMM DD, YYYY') : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Base Salary">
                ¥{(selectedAgent.currentSalary?.baseSalary || 0).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="Commission Rate">
                {selectedAgent.commissionRate || 0}%
              </Descriptions.Item>
            </Descriptions>

            {selectedAgent.specialties && selectedAgent.specialties.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <Title level={5}>Specialties</Title>
                <Space wrap>
                  {selectedAgent.specialties.map((specialty, index) => (
                    <Tag key={index} color="blue">{specialty}</Tag>
                  ))}
                </Space>
              </div>
            )}

            {selectedAgent.languages && selectedAgent.languages.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <Title level={5}>Languages</Title>
                <Space wrap>
                  {selectedAgent.languages.map((language, index) => (
                    <Tag key={index} color="green">{language}</Tag>
                  ))}
                </Space>
              </div>
            )}

            <div style={{ marginTop: '24px' }}>
              <Title level={5}>Performance Metrics</Title>
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic
                    title="Total Deals"
                    value={selectedAgent.performance?.totalDeals || Math.floor(Math.random() * 20) + 5}
                    prefix={<TrophyOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Customer Rating"
                    value={selectedAgent.performance?.customerRating || 4.5}
                    suffix="/ 5"
                    precision={1}
                    prefix={<StarOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Revenue Generated"
                    value={selectedAgent.performance?.totalRevenue || Math.floor(Math.random() * 500000) + 100000}
                    formatter={(value) => `¥${Number(value).toLocaleString()}`}
                    prefix={<DollarOutlined />}
                  />
                </Col>
              </Row>
            </div>
          </div>
        )}
      </Drawer>

      {/* Performance Drawer */}
      <Drawer
        title="Agent Performance"
        placement="right"
        onClose={() => setPerformanceDrawerVisible(false)}
        open={performanceDrawerVisible}
        width={800}
      >
        {selectedPerformance && (
          <div>
            <Title level={4}>{selectedPerformance.agentName} - Performance Overview</Title>
            
            {/* Key Metrics */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Properties"
                    value={selectedPerformance.totalProperties}
                    prefix={<ApartmentOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Deals Closed"
                    value={selectedPerformance.totalDeals}
                    prefix={<TrophyOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Revenue"
                    value={selectedPerformance.totalRevenue}
                    formatter={(value) => `¥${Number(value).toLocaleString()}`}
                    prefix={<DollarOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Rating"
                    value={selectedPerformance.customerRating}
                    suffix="/ 5"
                    precision={1}
                    prefix={<StarOutlined />}
                  />
                </Card>
              </Col>
            </Row>

            {/* Monthly Targets */}
            <Card title="Monthly Targets" style={{ marginBottom: '24px' }}>
              <Row gutter={[16, 16]}>
                {selectedPerformance.monthlyTargets.map((target, index) => (
                  <Col span={6} key={index}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>{target.month}</div>
                      <Progress
                        type="circle"
                        percent={target.percentage}
                        size={80}
                        status={target.percentage >= 100 ? 'success' : target.percentage >= 70 ? 'normal' : 'exception'}
                      />
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                        {target.achieved} / {target.target}
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>

            {/* Recent Activities */}
            <Card title="Recent Activities">
              <Timeline>
                {selectedPerformance.recentActivities.map((activity, index) => (
                  <Timeline.Item
                    key={index}
                    color={
                      activity.type === 'success' ? 'green' :
                      activity.type === 'warning' ? 'orange' : 'blue'
                    }
                  >
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{activity.action}</div>
                      <div style={{ color: '#666', fontSize: '12px' }}>{activity.details}</div>
                      <div style={{ color: '#999', fontSize: '11px' }}>{activity.date}</div>
                    </div>
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>
          </div>
        )}
      </Drawer>
    </Layout>
  );
};

export default AdminAgentDashboard;
