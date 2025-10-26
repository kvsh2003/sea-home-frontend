import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { 
  Layout, 
  Row, 
  Col, 
  Card, 
  Button, 
  Space, 
  Typography, 
  Tag, 
  Table, 
  Progress, 
  Statistic, 
  Avatar, 
  List, 
  Divider,
  Modal,
  Form,
  Input,
  Select,
  message,
  Tabs,
  Timeline,
  Badge,
  Rate,
  Calendar,
  Drawer,
  Upload,
  Menu
} from 'antd';
import { 
  HomeOutlined, 
  UserOutlined, 
  MessageOutlined, 
  DollarOutlined, 
  CalendarOutlined,
  StarOutlined,
  EyeOutlined,
  HeartOutlined,
  PhoneOutlined,
  MailOutlined,
  SettingOutlined,
  BellOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  SendOutlined,
  BarChartOutlined,
  TeamOutlined,
  TrophyOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { Option } = Select;
const { TextArea } = Input;

interface MarketingLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: 'website' | 'social' | 'referral' | 'advertising';
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  leadScore: number;
  assignedAgent: string;
  createdAt: string;
  lastContact: string;
  nextFollowUp: string;
}

interface MarketingAgent {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'manager' | 'agent' | 'specialist';
  performance: number;
  leadsAssigned: number;
  conversions: number;
  revenue: number;
  avatar: string;
}

interface Campaign {
  id: string;
  name: string;
  type: 'email' | 'social' | 'advertising' | 'content';
  status: 'draft' | 'active' | 'paused' | 'completed';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  startDate: string;
  endDate: string;
}

interface CustomerFeedback {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  category: 'service' | 'property' | 'website' | 'support';
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
}

interface CustomerEmail {
  id: string;
  customerName: string;
  email: string;
  subject: string;
  content: string;
  status: 'sent' | 'delivered' | 'opened' | 'clicked';
  sentAt: string;
  openedAt?: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  category: 'welcome' | 'follow-up' | 'promotional' | 'support';
  isActive: boolean;
  createdAt: string;
}

interface EmailCampaign {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused';
  recipients: number;
  sent: number;
  opened: number;
  clicked: number;
  scheduledAt: string;
  sentAt?: string;
}

const MarketingDashboard: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<MarketingLead[]>([]);
  const [agents, setAgents] = useState<MarketingAgent[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [feedback, setFeedback] = useState<CustomerFeedback[]>([]);
  const [customerEmails, setCustomerEmails] = useState<CustomerEmail[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [emailCampaigns, setEmailCampaigns] = useState<EmailCampaign[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [addLeadModalVisible, setAddLeadModalVisible] = useState(false);
  const [addCampaignModalVisible, setAddCampaignModalVisible] = useState(false);
  const [addTemplateModalVisible, setAddTemplateModalVisible] = useState(false);
  const [leadForm] = Form.useForm();
  const [campaignForm] = Form.useForm();
  const [templateForm] = Form.useForm();

  useEffect(() => {
    // Load marketing data from API instead of mock data
    setLeads([]);
    setAgents([]);
    setCampaigns([]);
    setFeedback([]);
    setCustomerEmails([]);
    setEmailTemplates([]);
    setEmailCampaigns([]);
  }, []);

  const handleAddLead = (values: any) => {
    const newLead: MarketingLead = {
      id: Date.now().toString(),
      name: values.name,
      email: values.email,
      phone: values.phone,
      source: values.source,
      status: 'new',
      leadScore: 50,
      assignedAgent: values.assignedAgent || 'Unassigned',
      createdAt: dayjs().format('YYYY-MM-DD'),
      lastContact: dayjs().format('YYYY-MM-DD'),
      nextFollowUp: dayjs().add(1, 'day').format('YYYY-MM-DD')
    };
    
    setLeads([...leads, newLead]);
    setAddLeadModalVisible(false);
    leadForm.resetFields();
    message.success('Lead added successfully!');
  };

  const handleAddCampaign = (values: any) => {
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: values.name,
      type: values.type,
      status: 'draft',
      budget: values.budget,
      spent: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      startDate: values.startDate,
      endDate: values.endDate
    };
    
    setCampaigns([...campaigns, newCampaign]);
    setAddCampaignModalVisible(false);
    campaignForm.resetFields();
    message.success('Campaign created successfully!');
  };

  const handleAddTemplate = (values: any) => {
    const newTemplate: EmailTemplate = {
      id: Date.now().toString(),
      name: values.name,
      subject: values.subject,
      content: values.content,
      category: values.category,
      isActive: true,
      createdAt: dayjs().format('YYYY-MM-DD')
    };
    
    setEmailTemplates([...emailTemplates, newTemplate]);
    setAddTemplateModalVisible(false);
    templateForm.resetFields();
    message.success('Email template created successfully!');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'draft': return 'orange';
      case 'paused': return 'yellow';
      case 'completed': return 'blue';
      default: return 'default';
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'website': return 'blue';
      case 'social': return 'purple';
      case 'referral': return 'green';
      case 'advertising': return 'orange';
      default: return 'default';
    }
  };

  const leadColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: MarketingLead) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.email}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.phone}</div>
        </div>
      )
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      render: (source: string) => (
        <Tag color={getSourceColor(source)}>
          {source.charAt(0).toUpperCase() + source.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={
          status === 'new' ? 'blue' : 
          status === 'contacted' ? 'orange' : 
          status === 'qualified' ? 'purple' : 
          status === 'converted' ? 'green' : 'red'
        }>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Lead Score',
      dataIndex: 'leadScore',
      key: 'leadScore',
      render: (score: number) => (
        <Progress 
          percent={score} 
          size="small" 
          strokeColor={score > 80 ? 'green' : score > 60 ? 'orange' : 'red'}
        />
      )
    },
    {
      title: 'Assigned Agent',
      dataIndex: 'assignedAgent',
      key: 'assignedAgent'
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY')
    }
  ];

  const campaignColumns = [
    {
      title: 'Campaign Name',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={
          type === 'email' ? 'blue' : 
          type === 'social' ? 'purple' : 
          type === 'advertising' ? 'orange' : 'green'
        }>
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Budget',
      dataIndex: 'budget',
      key: 'budget',
      render: (budget: number) => `¥${budget.toLocaleString()}`
    },
    {
      title: 'Spent',
      dataIndex: 'spent',
      key: 'spent',
      render: (spent: number) => `¥${spent.toLocaleString()}`
    },
    {
      title: 'Conversions',
      dataIndex: 'conversions',
      key: 'conversions'
    }
  ];

  const renderOverview = () => (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Leads"
              value={leads.length}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Campaigns"
              value={campaigns.filter(c => c.status === 'active').length}
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Marketing Agents"
              value={agents.length}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Conversions"
              value={leads.filter(l => l.status === 'converted').length}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Recent Leads">
            <Table
              dataSource={leads.slice(0, 5)}
              columns={leadColumns.slice(0, 3)}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Active Campaigns">
            <Table
              dataSource={campaigns.filter(c => c.status === 'active').slice(0, 5)}
              columns={campaignColumns.slice(0, 3)}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderLeads = () => (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddLeadModalVisible(true)}>
          Add Lead
        </Button>
      </div>
      <Table
        dataSource={leads}
        columns={leadColumns}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} leads`,
        }}
      />
    </div>
  );

  const renderCampaigns = () => (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddCampaignModalVisible(true)}>
          Create Campaign
        </Button>
      </div>
      <Table
        dataSource={campaigns}
        columns={campaignColumns}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} campaigns`,
        }}
      />
    </div>
  );

  const renderAgents = () => (
    <div>
      <Row gutter={[24, 24]}>
        {agents.map(agent => (
          <Col xs={24} sm={12} lg={8} key={agent.id}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                <Avatar src={agent.avatar} size={64} style={{ marginRight: 16 }} />
                <div>
                  <Title level={4} style={{ margin: 0 }}>{agent.name}</Title>
                  <Text type="secondary">{agent.role}</Text>
                </div>
              </div>
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Statistic title="Performance" value={agent.performance} suffix="%" />
                </Col>
                <Col span={12}>
                  <Statistic title="Leads" value={agent.leadsAssigned} />
                </Col>
                <Col span={12}>
                  <Statistic title="Conversions" value={agent.conversions} />
                </Col>
                <Col span={12}>
                  <Statistic title="Revenue" value={agent.revenue} prefix="¥" />
                </Col>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );

  const renderEmailMarketing = () => (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12}>
          <Card title="Email Templates">
            <div style={{ marginBottom: 16 }}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddTemplateModalVisible(true)}>
                Create Template
              </Button>
            </div>
            <Table
              dataSource={emailTemplates}
              columns={[
                {
                  title: 'Name',
                  dataIndex: 'name',
                  key: 'name'
                },
                {
                  title: 'Category',
                  dataIndex: 'category',
                  key: 'category',
                  render: (category: string) => (
                    <Tag color={
                      category === 'welcome' ? 'green' : 
                      category === 'follow-up' ? 'blue' : 
                      category === 'promotional' ? 'orange' : 'purple'
                    }>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Tag>
                  )
                },
                {
                  title: 'Status',
                  key: 'status',
                  render: (_, record: EmailTemplate) => (
                    <Tag color={record.isActive ? 'green' : 'red'}>
                      {record.isActive ? 'Active' : 'Inactive'}
                    </Tag>
                  )
                },
                {
                  title: 'Actions',
                  key: 'actions',
                  render: (_, record: EmailTemplate) => (
                    <Space>
                      <Button type="link" icon={<EditOutlined />} size="small">
                        Edit
                      </Button>
                      <Button type="link" icon={<SendOutlined />} size="small">
                        Send
                      </Button>
                    </Space>
                  )
                }
              ]}
              rowKey="id"
              pagination={false}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card title="Email Campaigns">
            <Table
              dataSource={emailCampaigns}
              columns={[
                {
                  title: 'Campaign',
                  dataIndex: 'name',
                  key: 'name'
                },
                {
                  title: 'Template',
                  dataIndex: 'templateName',
                  key: 'templateName'
                },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  key: 'status',
                  render: (status: string) => (
                    <Tag color={
                      status === 'sent' ? 'green' : 
                      status === 'sending' ? 'blue' : 
                      status === 'scheduled' ? 'orange' : 'red'
                    }>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Tag>
                  )
                },
                {
                  title: 'Recipients',
                  dataIndex: 'recipients',
                  key: 'recipients'
                },
                {
                  title: 'Opened',
                  dataIndex: 'opened',
                  key: 'opened'
                }
              ]}
              rowKey="id"
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'leads':
        return renderLeads();
      case 'campaigns':
        return renderCampaigns();
      case 'agents':
        return renderAgents();
      case 'email-marketing':
        return renderEmailMarketing();
      default:
        return renderOverview();
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Title level={3} style={{ margin: 0 }}>
          Marketing Dashboard
        </Title>
        <Space>
          <Badge count={5}>
            <Button type="text" icon={<BellOutlined />} size="large" />
          </Badge>
          <Avatar 
            size="large" 
            src={user?.avatar}
            style={{ backgroundColor: '#1890ff' }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'M'}
          </Avatar>
        </Space>
      </Header>

      <Layout>
        <Sider width={250} theme="light">
          <div style={{ padding: '24px 16px' }}>
            <Menu
              mode="inline"
              selectedKeys={[activeTab]}
              items={[
                {
                  key: 'overview',
                  icon: <BarChartOutlined />,
                  label: 'Overview'
                },
                {
                  key: 'leads',
                  icon: <UserOutlined />,
                  label: 'Leads'
                },
                {
                  key: 'campaigns',
                  icon: <BarChartOutlined />,
                  label: 'Campaigns'
                },
                {
                  key: 'agents',
                  icon: <TeamOutlined />,
                  label: 'Agents'
                },
                {
                  key: 'email-marketing',
                  icon: <MailOutlined />,
                  label: 'Email Marketing'
                }
              ]}
              onClick={({ key }: { key: string }) => setActiveTab(key)}
            />
          </div>
        </Sider>

        <Content style={{ margin: '24px', padding: 0 }}>
          {renderContent()}
        </Content>
      </Layout>

      {/* Add Lead Modal */}
      <Modal
        title="Add New Lead"
        open={addLeadModalVisible}
        onCancel={() => setAddLeadModalVisible(false)}
        footer={null}
      >
        <Form
          form={leadForm}
          layout="vertical"
          onFinish={handleAddLead}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter name' }]}
          >
            <Input placeholder="Enter lead name" />
          </Form.Item>
          
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>
          
          <Form.Item
            name="phone"
            label="Phone"
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>
          
          <Form.Item
            name="source"
            label="Lead Source"
            rules={[{ required: true, message: 'Please select source' }]}
          >
            <Select placeholder="Select source">
              <Option value="website">Website</Option>
              <Option value="social">Social Media</Option>
              <Option value="referral">Referral</Option>
              <Option value="advertising">Advertising</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="assignedAgent"
            label="Assign Agent"
          >
            <Select placeholder="Select agent">
              {agents.map(agent => (
                <Option key={agent.id} value={agent.name}>{agent.name}</Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button onClick={() => setAddLeadModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                Add Lead
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Campaign Modal */}
      <Modal
        title="Create New Campaign"
        open={addCampaignModalVisible}
        onCancel={() => setAddCampaignModalVisible(false)}
        footer={null}
      >
        <Form
          form={campaignForm}
          layout="vertical"
          onFinish={handleAddCampaign}
        >
          <Form.Item
            name="name"
            label="Campaign Name"
            rules={[{ required: true, message: 'Please enter campaign name' }]}
          >
            <Input placeholder="Enter campaign name" />
          </Form.Item>
          
          <Form.Item
            name="type"
            label="Campaign Type"
            rules={[{ required: true, message: 'Please select campaign type' }]}
          >
            <Select placeholder="Select type">
              <Option value="email">Email</Option>
              <Option value="social">Social Media</Option>
              <Option value="advertising">Advertising</Option>
              <Option value="content">Content Marketing</Option>
            </Select>
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="budget"
                label="Budget"
                rules={[{ required: true, message: 'Please enter budget' }]}
              >
                <Input placeholder="Enter budget" type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="startDate"
                label="Start Date"
                rules={[{ required: true, message: 'Please select start date' }]}
              >
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="endDate"
            label="End Date"
            rules={[{ required: true, message: 'Please select end date' }]}
          >
            <Input type="date" />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button onClick={() => setAddCampaignModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                Create Campaign
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Template Modal */}
      <Modal
        title="Create Email Template"
        open={addTemplateModalVisible}
        onCancel={() => setAddTemplateModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={templateForm}
          layout="vertical"
          onFinish={handleAddTemplate}
        >
          <Form.Item
            name="name"
            label="Template Name"
            rules={[{ required: true, message: 'Please enter template name' }]}
          >
            <Input placeholder="Enter template name" />
          </Form.Item>
          
          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select category' }]}
          >
            <Select placeholder="Select category">
              <Option value="welcome">Welcome</Option>
              <Option value="follow-up">Follow-up</Option>
              <Option value="promotional">Promotional</Option>
              <Option value="support">Support</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="subject"
            label="Email Subject"
            rules={[{ required: true, message: 'Please enter subject' }]}
          >
            <Input placeholder="Enter email subject" />
          </Form.Item>
          
          <Form.Item
            name="content"
            label="Email Content"
            rules={[{ required: true, message: 'Please enter content' }]}
          >
            <TextArea 
              rows={10} 
              placeholder="Enter email content (HTML supported)..."
            />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button onClick={() => setAddTemplateModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                Create Template
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default MarketingDashboard; 