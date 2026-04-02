import React, { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Table,
  Button,
  Space,
  Typography,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  Upload,
  message,
  Tabs,
  Statistic,
  Row,
  Col,
  Badge,
  Avatar,
  List,
  Divider,
  Tooltip,
  Popconfirm,
  Drawer,
  Timeline
} from 'antd';
import {
  SendOutlined,
  MailOutlined,
  UserOutlined,
  TeamOutlined,
  BankOutlined,
  MessageOutlined,
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
  DeleteOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import communicationService from '../services/communicationService';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface Communication {
  _id: string;
  senderId: string;
  senderType: 'user' | 'admin' | 'company';
  senderName: string;
  senderEmail: string;
  recipientId: string;
  recipientType: 'user' | 'admin' | 'company';
  recipientName: string;
  recipientEmail: string;
  subject: string;
  message: string;
  messageType: 'email' | 'internal_note' | 'system_notification';
  status: 'sent' | 'delivered' | 'read' | 'failed' | 'pending';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'property_request' | 'team_coordination' | 'company_collaboration' | 'user_support' | 'system_update';
  relatedRequestId?: string;
  relatedPropertyId?: string;
  attachments?: Array<{
    filename: string;
    path: string;
    size: number;
    type: string;
  }>;
  readAt?: string;
  deliveredAt?: string;
  sentAt: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

const CommunicationDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [loading, setLoading] = useState(false);
  const [composeModalVisible, setComposeModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedCommunication, setSelectedCommunication] = useState<Communication | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    searchText: ''
  });
  const [composeForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    loadCommunications();
    loadStats();
  }, [filters]);

  const loadCommunications = async () => {
    setLoading(true);
    try {
      console.log('🔍 Loading communications for user...');
      const response = await communicationService.getMyCommunications({
        category: filters.category || undefined,
        status: filters.status || undefined
      });
      console.log('✅ Communications loaded:', response.data);
      setCommunications(response.data);
    } catch (error: any) {
      console.error('❌ Error fetching communications:', error);
      if (error.response?.status === 401) {
        message.error('Authentication required. Please log in again.');
      } else {
        message.error('Failed to load communications. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await communicationService.getCommunicationStats();
      setStats(response.data);
    } catch (error: any) {
      console.error('Error fetching communication stats:', error);
      if (error.response?.status === 401) {
        message.error('Authentication required for stats. Please log in again.');
      }
    }
  };

  const handleCompose = () => {
    setComposeModalVisible(true);
    composeForm.resetFields();
  };

  const handleSendCommunication = async (values: any) => {
    try {
      await communicationService.sendCommunication({
        senderId: user?._id || user?.id || '',
        senderType: user?.role === 'admin' ? 'admin' : 'user',
        recipientId: values.recipientId,
        recipientType: values.recipientType,
        subject: values.subject,
        message: values.message,
        category: values.category,
        priority: values.priority,
        tags: values.tags?.split(',').map((tag: string) => tag.trim()) || []
      });
      
      message.success(t('userDashboard.communications.communicationSent'));
      setComposeModalVisible(false);
      loadCommunications();
    } catch (error) {
      message.error(t('userDashboard.communications.failedToSend'));
    }
  };

  const handleViewCommunication = (communication: Communication) => {
    setSelectedCommunication(communication);
    setViewModalVisible(true);
    
    // Mark as read if not already read
    if (communication.status !== 'read') {
      communicationService.markAsRead(communication._id);
    }
  };

  const handleMarkAsRead = async (communicationId: string) => {
    try {
      await communicationService.markAsRead(communicationId);
      message.success(t('userDashboard.communications.markedAsRead'));
      loadCommunications();
    } catch (error) {
      message.error(t('userDashboard.communications.failedToMarkRead'));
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
      case 'read': return 'green';
      case 'delivered': return 'blue';
      case 'sent': return 'orange';
      case 'failed': return 'red';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'property_request': return 'blue';
      case 'team_coordination': return 'purple';
      case 'company_collaboration': return 'cyan';
      case 'user_support': return 'green';
      case 'system_update': return 'orange';
      default: return 'default';
    }
  };

  const columns = [
    {
      title: t('userDashboard.communications.fromTo'),
      key: 'participants',
      width: isMobile ? 150 : 200,
      render: (_: any, record: Communication) => (
        <div>
          <div style={{ fontWeight: 'bold', fontSize: isMobile ? '12px' : '14px' }}>
            {isMobile ? `${record.senderName.split(' ')[0]} → ${record.recipientName.split(' ')[0]}` : `${record.senderName} → ${record.recipientName}`}
          </div>
          {!isMobile && (
            <div style={{ fontSize: '12px', color: '#666' }}>
              {record.senderEmail} → {record.recipientEmail}
            </div>
          )}
        </div>
      )
    },
    {
      title: t('userDashboard.communications.subject'),
      dataIndex: 'subject',
      key: 'subject',
      width: isMobile ? 150 : 250,
      render: (subject: string, record: Communication) => (
        <div>
          <div style={{ fontWeight: 'bold', fontSize: isMobile ? '12px' : '14px' }}>{subject}</div>
          {!isMobile && (
            <div style={{ fontSize: '12px', color: '#666' }}>
              {record.message.length > 100 
                ? `${record.message.substring(0, 100)}...` 
                : record.message
              }
            </div>
          )}
        </div>
      )
    },
    {
      title: t('userDashboard.communications.category'),
      dataIndex: 'category',
      key: 'category',
      width: isMobile ? 100 : 120,
      render: (category: string) => (
        <Tag color={getCategoryColor(category)} style={{ fontSize: isMobile ? '10px' : '12px' }}>
          {category?.replace('_', ' ').toUpperCase() || 'GENERAL'}
        </Tag>
      )
    },
    {
      title: t('userDashboard.communications.priority'),
      dataIndex: 'priority',
      key: 'priority',
      width: isMobile ? 80 : 100,
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)} style={{ fontSize: isMobile ? '10px' : '12px' }}>
          {priority?.toUpperCase() || 'MEDIUM'}
        </Tag>
      )
    },
    {
      title: t('userDashboard.communications.status'),
      dataIndex: 'status',
      key: 'status',
      width: isMobile ? 80 : 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)} style={{ fontSize: isMobile ? '10px' : '12px' }}>
          {status?.toUpperCase() || 'PENDING'}
        </Tag>
      )
    },
    {
      title: t('userDashboard.communications.date'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: isMobile ? 90 : 120,
      render: (date: string) => (
        <span style={{ fontSize: isMobile ? '11px' : '13px' }}>
          {isMobile ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : new Date(date).toLocaleDateString()}
        </span>
      )
    },
    {
      title: t('userDashboard.communications.actions'),
      key: 'actions',
      width: isMobile ? 100 : 150,
      fixed: (isMobile ? 'right' : undefined) as 'right' | undefined,
      render: (_: any, record: Communication) => (
        <Space size={isMobile ? 'small' : 'middle'} direction={isMobile ? 'vertical' : 'horizontal'}>
          <Button 
            type="link" 
            icon={<EyeOutlined />}
            onClick={() => handleViewCommunication(record)}
            size={isMobile ? 'small' : 'middle'}
            style={{ padding: isMobile ? '0 4px' : undefined }}
          >
            {isMobile ? '' : t('userDashboard.communications.view')}
          </Button>
          {record.status !== 'read' && (
            <Button 
              type="link" 
              icon={<CheckOutlined />}
              onClick={() => handleMarkAsRead(record._id)}
              size={isMobile ? 'small' : 'middle'}
              style={{ padding: isMobile ? '0 4px' : undefined }}
            >
              {isMobile ? '' : t('userDashboard.communications.markRead')}
            </Button>
          )}
        </Space>
      )
    }
  ];

  const filteredCommunications = communications.filter(comm => {
    const matchesSearch = comm.subject.toLowerCase().includes(filters.searchText.toLowerCase()) ||
                         comm.message.toLowerCase().includes(filters.searchText.toLowerCase()) ||
                         comm.senderName.toLowerCase().includes(filters.searchText.toLowerCase()) ||
                         comm.recipientName.toLowerCase().includes(filters.searchText.toLowerCase());
    
    const matchesCategory = !filters.category || comm.category === filters.category;
    const matchesStatus = !filters.status || comm.status === filters.status;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ 
        background: '#fff', 
        padding: isMobile ? '0 12px' : '0 24px', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: isMobile ? 'wrap' : 'nowrap',
        minHeight: isMobile ? 'auto' : '64px',
        height: 'auto',
        paddingTop: isMobile ? '12px' : '0',
        paddingBottom: isMobile ? '12px' : '0'
      }}>
        <Title level={3} style={{ margin: 0, color: '#1890ff', fontSize: isMobile ? '18px' : '24px' }}>
          {t('userDashboard.communications.internalSystem')}
        </Title>
        <Space size={isMobile ? 'small' : 'middle'} style={{ marginTop: isMobile ? '8px' : '0', width: isMobile ? '100%' : 'auto' }}>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={handleCompose}
            size={isMobile ? 'small' : 'middle'}
            block={isMobile}
          >
            {t('userDashboard.communications.compose')}
          </Button>
          <Button 
            icon={<ReloadOutlined />}
            onClick={loadCommunications}
            size={isMobile ? 'small' : 'middle'}
            block={isMobile}
          >
            {t('userDashboard.communications.refresh')}
          </Button>
        </Space>
      </Header>

      <Content style={{ margin: isMobile ? '12px' : '24px', padding: 0 }}>
        {/* Statistics */}
        {stats && (
          <Row gutter={[16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic 
                  title={t('userDashboard.communications.totalCommunications')} 
                  value={stats.total} 
                  prefix={<MessageOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic 
                  title={t('userDashboard.communications.unread')} 
                  value={stats.unread} 
                  prefix={<MailOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic 
                  title={t('userDashboard.communications.sentToday')} 
                  value={stats.byStatus?.find((s: any) => s._id === 'sent')?.count || 0}
                  prefix={<SendOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic 
                  title={t('userDashboard.communications.failedCount')} 
                  value={stats.byStatus?.find((s: any) => s._id === 'failed')?.count || 0}
                  prefix={<ExclamationCircleOutlined />}
                  valueStyle={{ color: '#ff4d4f' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        {/* Filters */}
        <Card style={{ marginBottom: isMobile ? 12 : 16 }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={24} md={8} lg={8}>
              <Input
                placeholder={t('userDashboard.communications.searchCommunications')}
                prefix={<SearchOutlined />}
                value={filters.searchText}
                onChange={(e) => setFilters({ ...filters, searchText: e.target.value })}
                size={isMobile ? 'small' : 'middle'}
              />
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Select
                placeholder={t('userDashboard.communications.filterByCategory')}
                value={filters.category || undefined}
                onChange={(value) => setFilters({ ...filters, category: value || '' })}
                style={{ width: '100%' }}
                allowClear
                size={isMobile ? 'small' : 'middle'}
                showSearch={false}
              >
                <Option value="property_request">{t('userDashboard.communications.propertyRequest')}</Option>
                <Option value="team_coordination">{t('userDashboard.communications.teamCoordination')}</Option>
                <Option value="company_collaboration">{t('userDashboard.communications.companyCollaboration')}</Option>
                <Option value="user_support">{t('userDashboard.communications.userSupport')}</Option>
                <Option value="system_update">{t('userDashboard.communications.systemUpdate')}</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Select
                placeholder={t('userDashboard.communications.filterByStatus')}
                value={filters.status || undefined}
                onChange={(value) => setFilters({ ...filters, status: value || '' })}
                style={{ width: '100%' }}
                allowClear
                size={isMobile ? 'small' : 'middle'}
                showSearch={false}
              >
                <Option value="pending">{t('userDashboard.communications.pending')}</Option>
                <Option value="sent">{t('userDashboard.communications.sent')}</Option>
                <Option value="delivered">{t('userDashboard.communications.delivered')}</Option>
                <Option value="read">{t('userDashboard.communications.read')}</Option>
                <Option value="failed">{t('userDashboard.communications.failed')}</Option>
              </Select>
            </Col>
            <Col xs={24} sm={24} md={4} lg={4}>
              <Button 
                icon={<FilterOutlined />}
                onClick={() => setFilters({ category: '', status: '', searchText: '' })}
                block={isMobile}
                size={isMobile ? 'small' : 'middle'}
                style={{ width: isMobile ? '100%' : 'auto' }}
              >
                {t('userDashboard.communications.clear')}
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Communications Table */}
        <Card>
          <Table
            dataSource={filteredCommunications}
            columns={columns}
            rowKey="_id"
            loading={loading}
            scroll={isMobile ? { x: 'max-content' } : undefined}
            pagination={{
              pageSize: 10,
              showSizeChanger: !isMobile,
              showQuickJumper: !isMobile,
              showTotal: (total, range) => isMobile ? `${range[0]}-${range[1]} of ${total}` : t('userDashboard.communications.showingCommunications', { range0: range[0], range1: range[1], total }),
              size: isMobile ? 'small' : 'default'
            }}
            size={isMobile ? 'small' : 'middle'}
          />
        </Card>
      </Content>

      {/* Compose Modal */}
      <Modal
        title={t('userDashboard.communications.composeCommunication')}
        open={composeModalVisible}
        onCancel={() => setComposeModalVisible(false)}
        footer={null}
        width={isMobile ? '95%' : 800}
        style={{ top: isMobile ? 10 : 50 }}
      >
        <Form
          form={composeForm}
          layout="vertical"
          onFinish={handleSendCommunication}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={t('userDashboard.communications.recipientType')}
                name="recipientType"
                rules={[{ required: true, message: t('userDashboard.communications.pleaseSelectRecipientType') }]}
              >
                <Select placeholder={t('userDashboard.communications.selectRecipientType')}>
                  <Option value="user">{t('userDashboard.communications.user')}</Option>
                  <Option value="admin">{t('userDashboard.communications.admin')}</Option>
                  <Option value="company">{t('userDashboard.communications.company')}</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={t('userDashboard.communications.recipientId')}
                name="recipientId"
                rules={[{ required: true, message: t('userDashboard.communications.pleaseEnterRecipientId') }]}
              >
                <Input placeholder={t('userDashboard.communications.enterRecipientId')} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            label={t('userDashboard.communications.subject')}
            name="subject"
            rules={[{ required: true, message: t('userDashboard.communications.pleaseEnterSubject') }]}
          >
            <Input placeholder={t('userDashboard.communications.enterSubject')} />
          </Form.Item>
          
          <Form.Item
            label={t('userDashboard.communications.message')}
            name="message"
            rules={[{ required: true, message: t('userDashboard.communications.pleaseEnterMessage') }]}
          >
            <TextArea rows={6} placeholder={t('userDashboard.communications.enterMessage')} />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={t('userDashboard.communications.category')}
                name="category"
                rules={[{ required: true, message: t('userDashboard.communications.pleaseSelectCategory') }]}
              >
                <Select placeholder={t('userDashboard.communications.selectCategory')}>
                  <Option value="property_request">{t('userDashboard.communications.propertyRequest')}</Option>
                  <Option value="team_coordination">{t('userDashboard.communications.teamCoordination')}</Option>
                  <Option value="company_collaboration">{t('userDashboard.communications.companyCollaboration')}</Option>
                  <Option value="user_support">{t('userDashboard.communications.userSupport')}</Option>
                  <Option value="system_update">{t('userDashboard.communications.systemUpdate')}</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={t('userDashboard.communications.priority')}
                name="priority"
                initialValue="medium"
              >
                <Select placeholder={t('userDashboard.communications.selectPriority')}>
                  <Option value="low">{t('userDashboard.communications.low')}</Option>
                  <Option value="medium">{t('userDashboard.communications.medium')}</Option>
                  <Option value="high">{t('userDashboard.communications.high')}</Option>
                  <Option value="urgent">{t('userDashboard.communications.urgent')}</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            label={t('userDashboard.communications.tags')}
            name="tags"
          >
            <Input placeholder={t('userDashboard.communications.enterTags')} />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                {t('userDashboard.communications.sendMessage')}
              </Button>
              <Button onClick={() => setComposeModalVisible(false)}>
                {t('userDashboard.communications.cancel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Communication Modal */}
      <Modal
        title={t('userDashboard.communications.communicationDetails')}
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)} size={isMobile ? 'small' : 'middle'}>
            {t('userDashboard.communications.close')}
          </Button>
        ]}
        width={isMobile ? '95%' : 800}
        style={{ top: isMobile ? 10 : 50 }}
      >
        {selectedCommunication && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>{t('userDashboard.communications.from')}</Text>
                <div>{selectedCommunication.senderName} ({selectedCommunication.senderEmail})</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {t('userDashboard.communications.type')} {selectedCommunication.senderType}
                </div>
              </Col>
              <Col span={12}>
                <Text strong>{t('userDashboard.communications.to')}</Text>
                <div>{selectedCommunication.recipientName} ({selectedCommunication.recipientEmail})</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {t('userDashboard.communications.type')} {selectedCommunication.recipientType}
                </div>
              </Col>
            </Row>
            
            <Divider />
            
            <div style={{ marginBottom: 16 }}>
              <Text strong>{t('userDashboard.communications.subject')}:</Text>
              <div style={{ fontSize: '16px', marginTop: 4 }}>
                {selectedCommunication.subject}
              </div>
            </div>
            
                         <div style={{ marginBottom: 16 }}>
               <Text strong>{t('userDashboard.communications.message')}:</Text>
               <div style={{ 
                 marginTop: 8, 
                 padding: 12, 
                 background: '#f5f5f5', 
                 borderRadius: 4,
                 whiteSpace: 'pre-wrap'
               }}>
                 {selectedCommunication.message}
               </div>
             </div>
             
             {selectedCommunication.attachments && selectedCommunication.attachments.length > 0 && (
               <div style={{ marginBottom: 16 }}>
                 <Text strong>{t('userDashboard.communications.attachments')}</Text>
                 <div style={{ marginTop: 8 }}>
                   {selectedCommunication.attachments.map((attachment, index) => (
                     <div key={index} style={{ 
                       padding: 8, 
                       border: '1px solid #d9d9d9', 
                       borderRadius: 4, 
                       marginBottom: 4,
                       display: 'flex',
                       justifyContent: 'space-between',
                       alignItems: 'center'
                     }}>
                       <div>
                         <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                         <Text>{attachment.filename}</Text>
                         <Text type="secondary" style={{ marginLeft: 8 }}>
                           ({(attachment.size / 1024 / 1024).toFixed(2)} MB)
                         </Text>
                       </div>
                       <Button 
                         type="link" 
                         size="small" 
                         icon={<DownloadOutlined />}
                         onClick={() => {
                           // Create download link
                           const link = document.createElement('a');
                           link.href = `http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net/uploads/${attachment.filename}`;
                           link.download = attachment.filename;
                           link.click();
                         }}
                       >
                         {t('userDashboard.communications.download')}
                       </Button>
                     </div>
                   ))}
                 </div>
               </div>
             )}
            
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Tag color={getCategoryColor(selectedCommunication.category)}>
                  {selectedCommunication.category?.replace('_', ' ').toUpperCase() || 'GENERAL'}
                </Tag>
              </Col>
              <Col span={8}>
                <Tag color={getPriorityColor(selectedCommunication.priority)}>
                  {selectedCommunication.priority?.toUpperCase() || 'MEDIUM'}
                </Tag>
              </Col>
              <Col span={8}>
                <Tag color={getStatusColor(selectedCommunication.status)}>
                  {selectedCommunication.status?.toUpperCase() || 'PENDING'}
                </Tag>
              </Col>
            </Row>
            
            {selectedCommunication.tags && selectedCommunication.tags.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <Text strong>{t('userDashboard.communications.tagsLabel')}</Text>
                <div style={{ marginTop: 4 }}>
                  {selectedCommunication.tags.map((tag, index) => (
                    <Tag key={index}>{tag}</Tag>
                  ))}
                </div>
              </div>
            )}
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Text type="secondary">{t('userDashboard.communications.sentLabel')}</Text>
                <div>{new Date(selectedCommunication.sentAt).toLocaleString()}</div>
              </Col>
              {selectedCommunication.deliveredAt && (
                <Col span={8}>
                  <Text type="secondary">{t('userDashboard.communications.deliveredLabel')}</Text>
                  <div>{new Date(selectedCommunication.deliveredAt).toLocaleString()}</div>
                </Col>
              )}
              {selectedCommunication.readAt && (
                <Col span={8}>
                  <Text type="secondary">{t('userDashboard.communications.readLabel')}</Text>
                  <div>{new Date(selectedCommunication.readAt).toLocaleString()}</div>
                </Col>
              )}
            </Row>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default CommunicationDashboard; 