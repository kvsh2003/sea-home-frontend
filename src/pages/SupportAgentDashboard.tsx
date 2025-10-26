import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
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
  Menu
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CustomerServiceOutlined,
  TeamOutlined,
  MessageOutlined,
  PhoneOutlined,
  MailOutlined,
  UserOutlined,
  HomeOutlined,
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
  CalendarOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  TrophyOutlined,
  FireOutlined,
  ThunderboltOutlined,
  BarChartOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search, TextArea } = Input;

interface SupportTicket {
  id: string;
  title: string;
  description: string;
  customer: string;
  customerEmail: string;
  customerPhone: string;
  agent: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  category: 'general' | 'property' | 'billing' | 'technical' | 'complaint';
  createdAt: string;
  updatedAt: string;
  responseTime: number;
  satisfaction: number;
  tags: string[];
}

interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy' | 'away';
  department: 'sales' | 'support' | 'marketing' | 'management';
  performance: {
    ticketsResolved: number;
    avgResponseTime: number;
    customerSatisfaction: number;
    leadsConverted: number;
    revenue: number;
  };
  currentLoad: number;
  skills: string[];
  availability: string[];
}

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: 'website' | 'referral' | 'social' | 'advertisement' | 'walk-in';
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'closed' | 'lost';
  assignedAgent: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budget: number;
  preferredLocation: string;
  propertyType: string;
  timeline: string;
  notes: string;
  createdAt: string;
  lastContact: string;
  nextFollowUp: string;
}

interface ChatMessage {
  id: string;
  sender: string;
  senderType: 'customer' | 'agent' | 'system';
  message: string;
  timestamp: string;
  attachments?: string[];
}

const SupportAgentDashboard: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState<[string, string]>(['2024-01-01', '2024-12-31']);
  const [activeTab, setActiveTab] = useState('tickets');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [chatVisible, setChatVisible] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [ticketModalVisible, setTicketModalVisible] = useState(false);
  const [leadModalVisible, setLeadModalVisible] = useState(false);
  const [agentModalVisible, setAgentModalVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !user || (user.role !== 'admin' && user.role !== 'company'))) {
      navigate('/login');
    }
  }, [isAuthenticated, user, authLoading, navigate]);

  // Handle window resize for responsive design
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Check on mount
    checkIsMobile();

    // Add event listener
    window.addEventListener('resize', checkIsMobile);

    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadAgents(),
        loadTickets(),
        loadLeads()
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
        console.error('No authentication token found');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/users/agents`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Agents loaded:', data);
      
      if (data.success && data.data) {
        // Transform the data to match the Agent interface
        const transformedAgents = data.data.map((agent: any) => ({
          id: agent._id,
          name: agent.name,
          email: agent.email,
          phone: agent.phone || 'N/A',
          avatar: agent.avatar || '',
          status: 'online', // Default status since it's not in the API response
          department: agent.role === 'agent' ? 'support' : 'management',
          performance: {
            ticketsResolved: Math.floor(Math.random() * 50) + 10, // Mock data for now
            avgResponseTime: Math.floor(Math.random() * 30) + 5,
            customerSatisfaction: Math.floor(Math.random() * 2) + 3,
            leadsConverted: Math.floor(Math.random() * 20) + 5,
            revenue: Math.floor(Math.random() * 1000000) + 500000
          },
          currentLoad: Math.floor(Math.random() * 100),
          skills: ['Customer Service', 'Property Management', 'Communication'],
          availability: ['Monday-Friday 9AM-6PM']
        }));
        
        setAgents(transformedAgents);
      }
    } catch (error) {
      console.error('❌ Error loading agents:', error);
    }
  };

  const loadTickets = async () => {
    try {
      // For now, we'll create some mock tickets since there's no tickets API yet
      // TODO: Replace with real API call when tickets endpoint is available
      const mockTickets: SupportTicket[] = [
        {
          id: 'T001',
          title: 'Property Inquiry',
          description: 'Customer wants to know about apartment availability',
          customer: 'John Doe',
          customerEmail: 'john@example.com',
          customerPhone: '+81-90-1234-5678',
          agent: 'Agent Smith',
          priority: 'medium',
          status: 'open',
          category: 'property',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          responseTime: 15,
          satisfaction: 4,
          tags: ['property', 'inquiry']
        },
        {
          id: 'T002',
          title: 'Billing Issue',
          description: 'Customer has questions about payment',
          customer: 'Jane Smith',
          customerEmail: 'jane@example.com',
          customerPhone: '+81-90-2345-6789',
          agent: 'Agent Johnson',
          priority: 'high',
          status: 'in-progress',
          category: 'billing',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          updatedAt: new Date().toISOString(),
          responseTime: 8,
          satisfaction: 5,
          tags: ['billing', 'payment']
        }
      ];
      
      setTickets(mockTickets);
    } catch (error) {
      console.error('❌ Error loading tickets:', error);
    }
  };

  const loadLeads = async () => {
    try {
      // For now, we'll create some mock leads since there's no leads API yet
      // TODO: Replace with real API call when leads endpoint is available
      const mockLeads: Lead[] = [
        {
          id: 'L001',
          name: 'Mike Wilson',
          email: 'mike@example.com',
          phone: '+81-90-3456-7890',
          source: 'website',
          status: 'new',
          assignedAgent: 'Agent Smith',
          priority: 'high',
          budget: 150000,
          preferredLocation: 'Shibuya',
          propertyType: '1LDK',
          timeline: 'Within 1 month',
          notes: 'Looking for modern apartment near station',
          createdAt: new Date().toISOString(),
          lastContact: new Date().toISOString(),
          nextFollowUp: new Date(Date.now() + 86400000).toISOString()
        },
        {
          id: 'L002',
          name: 'Sarah Brown',
          email: 'sarah@example.com',
          phone: '+81-90-4567-8901',
          source: 'referral',
          status: 'contacted',
          assignedAgent: 'Agent Johnson',
          priority: 'medium',
          budget: 200000,
          preferredLocation: 'Shinjuku',
          propertyType: '2LDK',
          timeline: 'Within 2 months',
          notes: 'Prefers furnished apartment',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          lastContact: new Date(Date.now() - 86400000).toISOString(),
          nextFollowUp: new Date(Date.now() + 172800000).toISOString()
        }
      ];
      
      setLeads(mockLeads);
    } catch (error) {
      console.error('❌ Error loading leads:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'red';
      case 'in-progress':
        return 'orange';
      case 'resolved':
        return 'green';
      case 'closed':
        return 'default';
      default:
        return 'default';
    }
  };

  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'green';
      case 'busy':
        return 'orange';
      case 'away':
        return 'yellow';
      case 'offline':
        return 'red';
      default:
        return 'default';
    }
  };

  const getLeadStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'blue';
      case 'contacted':
        return 'orange';
      case 'qualified':
        return 'green';
      case 'proposal':
        return 'purple';
      case 'negotiation':
        return 'gold';
      case 'closed':
        return 'success';
      case 'lost':
        return 'red';
      default:
        return 'default';
    }
  };

  const getSatisfactionIcon = (rating: number) => {
    if (rating >= 4) return <SmileOutlined style={{ color: '#52c41a' }} />;
    if (rating >= 3) return <MehOutlined style={{ color: '#faad14' }} />;
    return <FrownOutlined style={{ color: '#ff4d4f' }} />;
  };

  const ticketColumns: ColumnsType<SupportTicket> = [
    {
      title: 'Ticket',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: SupportTicket) => (
        <div>
          <Text strong>{title}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            #{record.id} • {record.category}
          </Text>
        </div>
      )
    },
    {
      title: 'Customer',
      dataIndex: 'customer',
      key: 'customer',
      render: (customer: string, record: SupportTicket) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <div>
            <Text strong>{customer}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.customerEmail}
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: 'Agent',
      dataIndex: 'agent',
      key: 'agent',
      render: (agent: string) => (
        <Space>
          <Avatar size="small" icon={<TeamOutlined />} />
          <Text>{agent}</Text>
        </Space>
      )
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
                          {priority?.toUpperCase() || 'MEDIUM'}
        </Tag>
      ),
      sorter: (a: SupportTicket, b: SupportTicket) => {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
                          {status?.replace('-', ' ').toUpperCase() || 'PENDING'}
        </Tag>
      )
    },
    {
      title: 'Response Time',
      dataIndex: 'responseTime',
      key: 'responseTime',
      render: (time: number) => (
        <Text style={{ color: time <= 15 ? '#52c41a' : time <= 30 ? '#faad14' : '#ff4d4f' }}>
          {time} min
        </Text>
      )
    },
    {
      title: 'Satisfaction',
      dataIndex: 'satisfaction',
      key: 'satisfaction',
      render: (rating: number) => (
        <Space>
          {getSatisfactionIcon(rating)}
          <Rate disabled defaultValue={rating} style={{ fontSize: 12 }} />
        </Space>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: SupportTicket) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => setSelectedTicket(record)} />
          <Button type="text" icon={<MessageOutlined />} size="small" onClick={() => setChatVisible(true)} />
          <Button type="text" icon={<EditOutlined />} size="small" />
        </Space>
      )
    }
  ];

  const agentColumns: ColumnsType<Agent> = [
    {
      title: 'Agent',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Agent) => (
        <Space>
          <Avatar size="large" icon={<UserOutlined />} style={{ backgroundColor: getAgentStatusColor(record.status) }}>
            {record.avatar}
          </Avatar>
          <div>
            <Text strong>{name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.department}
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge status={status as any} text={status.charAt(0).toUpperCase() + status.slice(1)} />
      )
    },
    {
      title: 'Performance',
      key: 'performance',
      render: (record: Agent) => (
        <div>
          <Text strong>¥{(record.performance.revenue / 1000000).toFixed(1)}M</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.performance.leadsConverted} leads • {record.performance.ticketsResolved} tickets
          </Text>
        </div>
      )
    },
    {
      title: 'Satisfaction',
      dataIndex: ['performance', 'customerSatisfaction'],
      key: 'satisfaction',
      render: (rating: number) => (
        <Rate disabled defaultValue={rating} style={{ fontSize: 12 }} />
      )
    },
    {
      title: 'Current Load',
      dataIndex: 'currentLoad',
      key: 'currentLoad',
      render: (load: number) => (
        <Progress percent={load} size="small" strokeColor={load > 80 ? '#ff4d4f' : load > 60 ? '#faad14' : '#52c41a'} />
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Agent) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" />
          <Button type="text" icon={<MessageOutlined />} size="small" />
          <Button type="text" icon={<PhoneOutlined />} size="small" />
        </Space>
      )
    }
  ];

  const leadColumns: ColumnsType<Lead> = [
    {
      title: 'Lead',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Lead) => (
        <div>
          <Text strong>{name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.email} • {record.phone}
          </Text>
        </div>
      )
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      render: (source: string) => (
        <Tag color="blue">{source.charAt(0).toUpperCase() + source.slice(1)}</Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getLeadStatusColor(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Budget',
      dataIndex: 'budget',
      key: 'budget',
      render: (budget: number) => (
        <Text strong style={{ color: '#1890ff' }}>
          ¥{budget.toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Location',
      dataIndex: 'preferredLocation',
      key: 'preferredLocation',
      render: (location: string) => (
        <Space>
          <EnvironmentOutlined />
          <Text>{location}</Text>
        </Space>
      )
    },
    {
      title: 'Next Follow-up',
      dataIndex: 'nextFollowUp',
      key: 'nextFollowUp',
      render: (date: string) => (
        <Text type="secondary">{dayjs(date).format('MMM DD, HH:mm')}</Text>
      ),
      sorter: (a: Lead, b: Lead) => new Date(a.nextFollowUp).getTime() - new Date(b.nextFollowUp).getTime()
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Lead) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => setSelectedLead(record)} />
          <Button type="text" icon={<MessageOutlined />} size="small" />
          <Button type="text" icon={<PhoneOutlined />} size="small" />
          <Button type="text" icon={<CalendarOutlined />} size="small" />
        </Space>
      )
    }
  ];

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message: ChatMessage = {
        id: Date.now().toString(),
        sender: 'Agent',
        senderType: 'agent',
        message: newMessage,
        timestamp: new Date().toISOString()
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage('');
    }
  };

  const quickActions = [
    {
      title: 'Create Ticket',
      icon: <PlusOutlined />,
      color: '#1890ff',
      action: () => setTicketModalVisible(true)
    },
    {
      title: 'Add Lead',
      icon: <UserOutlined />,
      color: '#52c41a',
      action: () => setLeadModalVisible(true)
    },
    {
      title: 'Live Chat',
      icon: <MessageOutlined />,
      color: '#722ed1',
      action: () => setChatVisible(true)
    },
    {
      title: 'Agent Management',
      icon: <TeamOutlined />,
      color: '#faad14',
      action: () => setAgentModalVisible(true)
    }
  ];

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <Layout style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>Loading...</div>
          <div>Please wait while we verify your access...</div>
        </div>
      </Layout>
    );
  }

  // Don't render if not authenticated
  if (!isAuthenticated || !user || (user.role !== 'admin' && user.role !== 'company')) {
    return null;
  }

  return (
    <Layout className="support-agent-dashboard" style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{
        background: '#fff',
        padding: isMobile ? '0 16px' : '0 32px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: isMobile ? '56px' : '70px'
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img 
                src="/logo-image.png" 
                alt="SeaHome Net Logo" 
                style={{ 
                  height: isMobile ? '28px' : '34px'
                }}
              />
              <span 
                style={{ 
                  fontSize: isMobile ? '1.2rem' : '1.4rem', 
                  fontWeight: '700',
                  letterSpacing: isMobile ? '0.3px' : '0.5px',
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
                fontSize: isMobile ? '10px' : '11px',
                color: '#8c8c8c',
                fontWeight: '500',
                letterSpacing: '0.2px',
                marginLeft: isMobile ? '40px' : '46px'
              }}
            >
              Support & Agent Dashboard
            </div>
          </div>
        </Link>
        <Space size={isMobile ? 'small' : 'large'}>
          <RangePicker
            size={isMobile ? 'small' : 'middle'}
            value={[selectedDateRange[0] ? dayjs(selectedDateRange[0]) : null, selectedDateRange[1] ? dayjs(selectedDateRange[1]) : null]}
            onChange={(dates) => {
              if (dates) {
                setSelectedDateRange([dates[0]?.toISOString().split('T')[0] || '', dates[1]?.toISOString().split('T')[0] || '']);
              }
            }}
          />
          <Button 
            icon={<ReloadOutlined />} 
            onClick={loadAllData}
            loading={loading}
            size={isMobile ? 'small' : 'middle'}
          >
            {isMobile ? '' : 'Refresh'}
          </Button>
        </Space>
      </Header>

      <Layout>
        <Sider 
          width={isMobile ? 200 : 280} 
          style={{ 
            background: '#fff', 
            margin: isMobile ? '16px 0 16px 16px' : '32px 0 32px 32px', 
            borderRadius: 8 
          }}
        >
          <div style={{ padding: isMobile ? '16px 12px' : '32px 24px' }}>
            <Title level={isMobile ? 5 : 3} style={{ marginBottom: isMobile ? 16 : 32 }}>Quick Actions</Title>
            <Space direction="vertical" style={{ width: '100%' }} size={isMobile ? 'small' : 'large'}>
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  type="default"
                  icon={action.icon}
                  size={isMobile ? 'middle' : 'large'}
                  style={{
                    width: '100%',
                    height: isMobile ? 40 : 56,
                    borderColor: action.color,
                    color: action.color,
                    fontSize: isMobile ? '12px' : '16px'
                  }}
                  onClick={action.action}
                >
                  {action.title}
                </Button>
              ))}
            </Space>

            <Divider style={{ margin: isMobile ? '16px 0' : '32px 0' }} />

            <Title level={isMobile ? 5 : 3} style={{ marginBottom: isMobile ? 12 : 24 }}>Live Stats</Title>
            <Space direction="vertical" style={{ width: '100%' }} size={isMobile ? 'small' : 'middle'}>
              <Card size="small" style={{ fontSize: isMobile ? '12px' : '16px' }}>
                <Statistic
                  title="Active Tickets"
                  value={tickets.filter(t => t.status === 'open' || t.status === 'in-progress').length}
                  valueStyle={{ color: '#ff4d4f', fontSize: isMobile ? '16px' : '24px' }}
                />
              </Card>
              <Card size="small" style={{ fontSize: isMobile ? '12px' : '16px' }}>
                <Statistic
                  title="Online Agents"
                  value={agents.filter(a => a.status === 'online').length}
                  valueStyle={{ color: '#52c41a', fontSize: isMobile ? '16px' : '24px' }}
                />
              </Card>
              <Card size="small" style={{ fontSize: isMobile ? '12px' : '16px' }}>
                <Statistic
                  title="New Leads"
                  value={leads.filter(l => l.status === 'new').length}
                  valueStyle={{ color: '#1890ff', fontSize: isMobile ? '16px' : '24px' }}
                />
              </Card>
            </Space>
          </div>
        </Sider>

        <Content style={{ 
          margin: isMobile ? '16px 16px 16px 0' : '32px 32px 32px 0', 
          padding: 0 
        }}>
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab} 
            size={isMobile ? 'small' : 'large'}
            style={{ marginBottom: isMobile ? 16 : 24 }}
            items={[
              {
                key: 'tickets',
                label: <span><CustomerServiceOutlined />Support Tickets</span>,
                children: (
                  <Card style={{ marginTop: isMobile ? 0 : 16 }}>
                    <Row gutter={[24, 24]} style={{ marginBottom: isMobile ? 16 : 32 }}>
                      <Col xs={24} sm={12} md={8}>
                        <Search 
                          placeholder="Search tickets..." 
                          size={isMobile ? 'middle' : 'large'}
                        />
                      </Col>
                      <Col xs={24} sm={12} md={4}>
                        <Select 
                          placeholder="Filter by status" 
                          style={{ width: '100%' }}
                          size={isMobile ? 'middle' : 'large'}
                        >
                          <Option value="all">All Status</Option>
                          <Option value="open">Open</Option>
                          <Option value="in-progress">In Progress</Option>
                          <Option value="resolved">Resolved</Option>
                          <Option value="closed">Closed</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={4}>
                        <Select 
                          placeholder="Filter by priority" 
                          style={{ width: '100%' }}
                          size={isMobile ? 'middle' : 'large'}
                        >
                          <Option value="all">All Priorities</Option>
                          <Option value="urgent">Urgent</Option>
                          <Option value="high">High</Option>
                          <Option value="medium">Medium</Option>
                          <Option value="low">Low</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                        <Space direction={isMobile ? 'vertical' : 'horizontal'} style={{ width: isMobile ? '100%' : 'auto' }} size={isMobile ? 'small' : 'middle'}>
                          <Button 
                            icon={<PlusOutlined />} 
                            type="primary"
                            size={isMobile ? 'middle' : 'large'}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            New Ticket
                          </Button>
                          <Button 
                            icon={<ExportOutlined />}
                            size={isMobile ? 'middle' : 'large'}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            Export
                          </Button>
                        </Space>
                      </Col>
                    </Row>

                    <Table
                      columns={ticketColumns}
                      dataSource={tickets}
                      rowKey="id"
                      loading={loading}
                      style={{ marginTop: isMobile ? 0 : 16 }}
                      pagination={{
                        pageSize: isMobile ? 5 : 15,
                        showSizeChanger: !isMobile,
                        showQuickJumper: !isMobile,
                        showTotal: isMobile ? undefined : (total, range) => `${range[0]}-${range[1]} of ${total} tickets`,
                        size: isMobile ? 'small' : 'default',
                        simple: isMobile,
                        style: { marginTop: isMobile ? 16 : 24 }
                      }}
                    />
                  </Card>
                )
              },
              {
                key: 'agents',
                label: <span><TeamOutlined />Agent Management</span>,
                children: (
                  <Card>
                    <Row gutter={[16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
                      <Col xs={24} sm={12} md={8}>
                        <Search 
                          placeholder="Search agents..." 
                          size={isMobile ? 'middle' : 'large'}
                        />
                      </Col>
                      <Col xs={24} sm={12} md={4}>
                        <Select 
                          placeholder="Filter by status" 
                          style={{ width: '100%' }}
                          size={isMobile ? 'middle' : 'large'}
                        >
                          <Option value="all">All Status</Option>
                          <Option value="online">Online</Option>
                          <Option value="busy">Busy</Option>
                          <Option value="away">Away</Option>
                          <Option value="offline">Offline</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={4}>
                        <Select 
                          placeholder="Filter by department" 
                          style={{ width: '100%' }}
                          size={isMobile ? 'middle' : 'large'}
                        >
                          <Option value="all">All Departments</Option>
                          <Option value="sales">Sales</Option>
                          <Option value="support">Support</Option>
                          <Option value="marketing">Marketing</Option>
                          <Option value="management">Management</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                        <Space direction={isMobile ? 'vertical' : 'horizontal'} style={{ width: isMobile ? '100%' : 'auto' }}>
                          <Button 
                            icon={<PlusOutlined />} 
                            type="primary"
                            size={isMobile ? 'middle' : 'large'}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            Add Agent
                          </Button>
                          <Button 
                            icon={<BarChartOutlined />}
                            size={isMobile ? 'middle' : 'large'}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            Performance Report
                          </Button>
                        </Space>
                      </Col>
                    </Row>

                    <Table
                      columns={agentColumns}
                      dataSource={agents}
                      rowKey="id"
                      loading={loading}
                      pagination={{
                        pageSize: isMobile ? 5 : 10,
                        showSizeChanger: !isMobile,
                        showQuickJumper: !isMobile,
                        showTotal: isMobile ? undefined : (total, range) => `${range[0]}-${range[1]} of ${total} agents`,
                        size: isMobile ? 'small' : 'default',
                        simple: isMobile
                      }}
                    />
                  </Card>
                )
              },
              {
                key: 'leads',
                label: <span><UserOutlined />Lead Management</span>,
                children: (
                  <Card>
                    <Row gutter={[16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
                      <Col xs={24} sm={12} md={8}>
                        <Search 
                          placeholder="Search leads..." 
                          size={isMobile ? 'middle' : 'large'}
                        />
                      </Col>
                      <Col xs={24} sm={12} md={4}>
                        <Select 
                          placeholder="Filter by status" 
                          style={{ width: '100%' }}
                          size={isMobile ? 'middle' : 'large'}
                        >
                          <Option value="all">All Status</Option>
                          <Option value="new">New</Option>
                          <Option value="contacted">Contacted</Option>
                          <Option value="qualified">Qualified</Option>
                          <Option value="proposal">Proposal</Option>
                          <Option value="negotiation">Negotiation</Option>
                          <Option value="closed">Closed</Option>
                          <Option value="lost">Lost</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={4}>
                        <Select 
                          placeholder="Filter by source" 
                          style={{ width: '100%' }}
                          size={isMobile ? 'middle' : 'large'}
                        >
                          <Option value="all">All Sources</Option>
                          <Option value="website">Website</Option>
                          <Option value="referral">Referral</Option>
                          <Option value="social">Social</Option>
                          <Option value="advertisement">Advertisement</Option>
                          <Option value="walk-in">Walk-in</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                        <Space direction={isMobile ? 'vertical' : 'horizontal'} style={{ width: isMobile ? '100%' : 'auto' }}>
                          <Button 
                            icon={<PlusOutlined />} 
                            type="primary"
                            size={isMobile ? 'middle' : 'large'}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            Add Lead
                          </Button>
                          <Button 
                            icon={<ExportOutlined />}
                            size={isMobile ? 'middle' : 'large'}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            Export
                          </Button>
                        </Space>
                      </Col>
                    </Row>

                    <Table
                      columns={leadColumns}
                      dataSource={leads}
                      rowKey="id"
                      loading={loading}
                      pagination={{
                        pageSize: isMobile ? 5 : 10,
                        showSizeChanger: !isMobile,
                        showQuickJumper: !isMobile,
                        showTotal: isMobile ? undefined : (total, range) => `${range[0]}-${range[1]} of ${total} leads`,
                        size: isMobile ? 'small' : 'default',
                        simple: isMobile
                      }}
                    />
                  </Card>
                )
              }
            ]}
          />
        </Content>
      </Layout>

      {/* Live Chat Drawer */}
      <Drawer
        title="Live Chat Support"
        placement="right"
        width={400}
        visible={chatVisible}
        onClose={() => setChatVisible(false)}
        extra={
          <Space>
            <Button icon={<VideoCameraOutlined />} size="small" />
            <Button icon={<PhoneOutlined />} size="small" />
          </Space>
        }
      >
        <div style={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}>
                     <div style={{ flex: 1, overflow: 'auto', marginBottom: 16 }}>
             {chatMessages.map((msg) => (
               <div key={msg.id} style={{ marginBottom: 16, display: 'flex', alignItems: 'flex-start' }}>
                 <Avatar 
                   icon={msg.senderType === 'customer' ? <UserOutlined /> : <TeamOutlined />} 
                   style={{ marginRight: 12 }}
                 />
                 <div style={{ flex: 1 }}>
                   <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                     <Text strong style={{ marginRight: 8 }}>{msg.sender}</Text>
                     <Text type="secondary" style={{ fontSize: 12 }}>
                       {dayjs(msg.timestamp).format('HH:mm')}
                     </Text>
                   </div>
                   <div style={{ 
                     background: msg.senderType === 'customer' ? '#f0f0f0' : '#1890ff', 
                     color: msg.senderType === 'customer' ? '#000' : '#fff',
                     padding: '8px 12px', 
                     borderRadius: 8,
                     maxWidth: '80%',
                     wordWrap: 'break-word'
                   }}>
                     {msg.message}
                   </div>
                 </div>
               </div>
             ))}
           </div>
          <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
            <Space.Compact style={{ width: '100%' }}>
              <TextArea
                value={newMessage}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                autoSize={{ minRows: 2, maxRows: 4 }}
                onPressEnter={handleSendMessage}
              />
              <Button type="primary" icon={<SendOutlined />} onClick={handleSendMessage}>
                Send
              </Button>
            </Space.Compact>
          </div>
        </div>
      </Drawer>

      {/* Ticket Detail Modal */}
      <Modal
        title="Ticket Details"
        visible={!!selectedTicket}
        onCancel={() => setSelectedTicket(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedTicket(null)}>
            Close
          </Button>,
          <Button key="chat" type="primary" icon={<MessageOutlined />} onClick={() => setChatVisible(true)}>
            Open Chat
          </Button>
        ]}
        width={800}
      >
        {selectedTicket && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>Title:</Text>
                <br />
                <Text>{selectedTicket.title}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Status:</Text>
                <br />
                <Tag color={getStatusColor(selectedTicket.status)}>
                  {selectedTicket.status.replace('-', ' ').toUpperCase()}
                </Tag>
              </Col>
              <Col span={12}>
                <Text strong>Customer:</Text>
                <br />
                <Text>{selectedTicket.customer}</Text>
                <br />
                <Text type="secondary">{selectedTicket.customerEmail}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Assigned Agent:</Text>
                <br />
                <Text>{selectedTicket.agent}</Text>
              </Col>
              <Col span={24}>
                <Text strong>Description:</Text>
                <br />
                <Text>{selectedTicket.description}</Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>

      {/* Lead Detail Modal */}
      <Modal
        title="Lead Details"
        visible={!!selectedLead}
        onCancel={() => setSelectedLead(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedLead(null)}>
            Close
          </Button>,
          <Button key="contact" type="primary" icon={<PhoneOutlined />}>
            Contact Lead
          </Button>
        ]}
        width={800}
      >
        {selectedLead && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>Name:</Text>
                <br />
                <Text>{selectedLead.name}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Status:</Text>
                <br />
                <Tag color={getLeadStatusColor(selectedLead.status)}>
                  {selectedLead.status.charAt(0).toUpperCase() + selectedLead.status.slice(1)}
                </Tag>
              </Col>
              <Col span={12}>
                <Text strong>Budget:</Text>
                <br />
                <Text strong style={{ color: '#1890ff' }}>
                  ¥{selectedLead.budget.toLocaleString()}
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>Timeline:</Text>
                <br />
                <Text>{selectedLead.timeline}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Preferred Location:</Text>
                <br />
                <Text>{selectedLead.preferredLocation}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Property Type:</Text>
                <br />
                <Text>{selectedLead.propertyType}</Text>
              </Col>
              <Col span={24}>
                <Text strong>Notes:</Text>
                <br />
                <Text>{selectedLead.notes}</Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default SupportAgentDashboard; 