import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Layout,
  Typography,
  Row,
  Col,
  Card,
  Table,
  Tag,
  Space,
  Button,
  Modal,
  Form,
  Select,
  Input,
  message,
  Statistic,
  DatePicker,
  Tooltip,
  Badge,
  Drawer,
  Descriptions,
  Divider
} from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  DollarOutlined,
  TeamOutlined,
  GlobalOutlined,
  IdcardOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  FilterOutlined,
  ExportOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface HomepagePropertyRequest {
  _id: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  requestDate: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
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
  additionalNotes?: string;
  assignedAgent?: {
    _id: string;
    name: string;
    email: string;
  };
  assignedCompany?: {
    _id: string;
    name: string;
  };
  priority: 'low' | 'medium' | 'high' | 'urgent';
  notes?: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

const HomepagePropertyRequestsDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [requests, setRequests] = useState<HomepagePropertyRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>({});
  const [selectedRequest, setSelectedRequest] = useState<HomepagePropertyRequest | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm] = Form.useForm();
  const [filters, setFilters] = useState({
    status: '',
    city: '',
    source: ''
  });

  // Load data on component mount
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadRequests();
      loadStats();
    }
  }, [isAuthenticated, user]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/homepage-property-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }
      
      const data = await response.json();
      setRequests(data.data || []);
    } catch (error) {
      console.error('Error loading requests:', error);
      message.error(t('dashboard.messages.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/homepage-property-requests/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      
      const data = await response.json();
      setStats(data.data || {});
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleViewRequest = (request: HomepagePropertyRequest) => {
    setSelectedRequest(request);
    setViewModalVisible(true);
  };

  const handleEditRequest = (request: HomepagePropertyRequest) => {
    setSelectedRequest(request);
    editForm.setFieldsValue({
      status: request.status,
      priority: request.priority,
      notes: request.notes
    });
    setEditModalVisible(true);
  };

  const handleUpdateRequest = async (values: any) => {
    try {
      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/homepage-property-requests/${selectedRequest?._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(values)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update request');
      }
      
      message.success(t('dashboard.messages.updateSuccess'));
      setEditModalVisible(false);
      loadRequests();
    } catch (error) {
      console.error('Error updating request:', error);
      message.error(t('dashboard.messages.updateError'));
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    Modal.confirm({
      title: t('dashboard.deleteConfirm.title'),
      content: t('dashboard.deleteConfirm.content'),
      okText: t('dashboard.deleteConfirm.okText'),
      okType: 'danger',
      cancelText: t('dashboard.deleteConfirm.cancelText'),
      onOk: async () => {
        try {
          const token = localStorage.getItem('seahome_token');
          const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/homepage-property-requests/${requestId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (!response.ok) {
            throw new Error('Failed to delete request');
          }
          
          message.success(t('dashboard.messages.deleteSuccess'));
          loadRequests();
        } catch (error) {
          console.error('Error deleting request:', error);
          message.error(t('dashboard.messages.deleteError'));
        }
      }
    });
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      pending: 'orange',
      assigned: 'blue',
      in_progress: 'processing',
      completed: 'success',
      cancelled: 'error'
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority: string) => {
    const colors: { [key: string]: string } = {
      low: 'green',
      medium: 'blue',
      high: 'orange',
      urgent: 'red'
    };
    return colors[priority] || 'default';
  };

  const columns = [
    {
      title: t('dashboard.table.customer'),
      key: 'customer',
      render: (record: HomepagePropertyRequest) => (
        <Space direction="vertical" size="small">
          <Text strong>{record.customerName}</Text>
          <Text type="secondary">{record.customerEmail}</Text>
        </Space>
      )
    },
    {
      title: t('dashboard.table.requestDetails'),
      key: 'details',
      render: (record: HomepagePropertyRequest) => (
        <Space direction="vertical" size="small">
          <Text>{t('dashboard.table.budget')}: {record.rentBudget}</Text>
          <Text>{t('dashboard.table.layout')}: {record.layout}</Text>
          <Text>{t('dashboard.table.city')}: {record.city}</Text>
        </Space>
      )
    },
    {
      title: t('dashboard.table.residents'),
      dataIndex: 'residents',
      key: 'residents',
      render: (residents: string, record: HomepagePropertyRequest) => (
        <Space direction="vertical" size="small">
          <Text>{residents}</Text>
          {record.numberOfPersons && (
            <Text type="secondary">{record.numberOfPersons} {t('dashboard.table.persons')}</Text>
          )}
          {record.hasChildrenUnder10 && (
            <Text type="secondary">
              {t('dashboard.table.childrenUnder10')}: {record.hasChildrenUnder10 === 'yes' ? t('dashboard.table.yes') : t('dashboard.table.no')}
            </Text>
          )}
        </Space>
      )
    },
    {
      title: t('dashboard.table.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {t(`dashboard.status.${status === 'in_progress' ? 'inProgress' : status}`)}
        </Tag>
      )
    },
    {
      title: t('dashboard.table.priority'),
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {t(`dashboard.priority.${priority}`)}
        </Tag>
      )
    },
    {
      title: t('dashboard.table.date'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <Text>{dayjs(date).format('MMM DD, YYYY')}</Text>
      )
    },
    {
      title: t('dashboard.table.actions'),
      key: 'actions',
      render: (record: HomepagePropertyRequest) => (
        <Space>
          <Tooltip title={t('dashboard.actions.viewDetails')}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewRequest(record)}
            />
          </Tooltip>
          <Tooltip title={t('dashboard.actions.edit')}>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditRequest(record)}
            />
          </Tooltip>
          <Tooltip title={t('dashboard.actions.delete')}>
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteRequest(record._id)}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <Layout style={{ minHeight: '100vh', padding: '50px' }}>
        <Content style={{ textAlign: 'center' }}>
          <Title level={2}>{t('dashboard.accessDenied')}</Title>
          <Paragraph>{t('dashboard.accessDeniedMessage')}</Paragraph>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <HomeOutlined style={{ fontSize: '24px', color: 'white', marginRight: '12px' }} />
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            {t('dashboard.title')}
          </Title>
        </div>
        <Space>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={loadRequests}
            style={{ color: 'white', borderColor: 'white' }}
          >
            {t('dashboard.refresh')}
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px' }}>
        {/* Stats Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('dashboard.stats.totalRequests')}
                value={stats.total || 0}
                prefix={<HomeOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('dashboard.stats.pending')}
                value={stats.pending || 0}
                prefix={<UserOutlined style={{ color: '#faad14' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('dashboard.stats.inProgress')}
                value={stats.inProgress || 0}
                prefix={<CalendarOutlined style={{ color: '#52c41a' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('dashboard.stats.completed')}
                value={stats.completed || 0}
                prefix={<HomeOutlined style={{ color: '#722ed1' }} />}
              />
            </Card>
          </Col>
        </Row>

        {/* Requests Table */}
        <Card title={t('dashboard.table.propertyRequests')} extra={
          <Space>
            <Button icon={<FilterOutlined />}>{t('dashboard.table.filter')}</Button>
            <Button icon={<ExportOutlined />}>{t('dashboard.table.export')}</Button>
          </Space>
        }>
          <Table
            columns={columns}
            dataSource={requests}
            rowKey="_id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} requests`
            }}
          />
        </Card>

        {/* View Request Modal */}
        <Modal
          title={t('dashboard.modal.viewTitle')}
          open={viewModalVisible}
          onCancel={() => setViewModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setViewModalVisible(false)}>
              {t('dashboard.modal.close')}
            </Button>
          ]}
          width={800}
        >
          {selectedRequest && (
            <Descriptions column={2} bordered>
              <Descriptions.Item label={t('dashboard.modal.customerName')} span={2}>
                {selectedRequest.customerName}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.email')}>
                {selectedRequest.customerEmail}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.requestDate')}>
                {dayjs(selectedRequest.requestDate).format('MMM DD, YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.rentBudget')}>
                {selectedRequest.rentBudget}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.initialCost')}>
                {selectedRequest.initialCost}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.residents')}>
                {selectedRequest.residents}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.moveInDate')}>
                {selectedRequest.moveInDate}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.layout')}>
                {selectedRequest.layout}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.japaneseLevel')}>
                {selectedRequest.japaneseLevel}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.visaType')}>
                {selectedRequest.visaType}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.city')}>
                {selectedRequest.city}
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.station')}>
                {selectedRequest.stationName || t('dashboard.modal.notSpecified')}
              </Descriptions.Item>
              {selectedRequest.numberOfPersons && (
                <Descriptions.Item label={t('dashboard.modal.numberOfPersons')}>
                  {selectedRequest.numberOfPersons}
                </Descriptions.Item>
              )}
              {selectedRequest.hasChildrenUnder10 && (
                <Descriptions.Item label={t('dashboard.modal.childrenUnder10')}>
                  {selectedRequest.hasChildrenUnder10 === 'yes' ? t('dashboard.table.yes') : t('dashboard.table.no')}
                </Descriptions.Item>
              )}
              <Descriptions.Item label={t('dashboard.modal.status')} span={2}>
                <Tag color={getStatusColor(selectedRequest.status)}>
                  {t(`dashboard.status.${selectedRequest.status === 'in_progress' ? 'inProgress' : selectedRequest.status}`)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('dashboard.modal.priority')} span={2}>
                <Tag color={getPriorityColor(selectedRequest.priority)}>
                  {t(`dashboard.priority.${selectedRequest.priority}`)}
                </Tag>
              </Descriptions.Item>
              {selectedRequest.additionalNotes && (
                <Descriptions.Item label={t('dashboard.modal.additionalNotes')} span={2}>
                  {selectedRequest.additionalNotes}
                </Descriptions.Item>
              )}
            </Descriptions>
          )}
        </Modal>

        {/* Edit Request Modal */}
        <Modal
          title={t('dashboard.modal.editTitle')}
          open={editModalVisible}
          onCancel={() => setEditModalVisible(false)}
          footer={[
            <Button key="cancel" onClick={() => setEditModalVisible(false)}>
              {t('dashboard.modal.cancel')}
            </Button>,
            <Button key="submit" type="primary" onClick={() => editForm.submit()}>
              {t('dashboard.modal.update')}
            </Button>
          ]}
        >
          <Form
            form={editForm}
            layout="vertical"
            onFinish={handleUpdateRequest}
          >
            <Form.Item
              name="status"
              label={t('dashboard.modal.status')}
              rules={[{ required: true, message: t('dashboard.messages.selectStatus') }]}
            >
              <Select>
                <Option value="pending">{t('dashboard.statusOptions.pending')}</Option>
                <Option value="assigned">{t('dashboard.statusOptions.assigned')}</Option>
                <Option value="in_progress">{t('dashboard.statusOptions.inProgress')}</Option>
                <Option value="completed">{t('dashboard.statusOptions.completed')}</Option>
                <Option value="cancelled">{t('dashboard.statusOptions.cancelled')}</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="priority"
              label={t('dashboard.modal.priority')}
              rules={[{ required: true, message: t('dashboard.messages.selectPriority') }]}
            >
              <Select>
                <Option value="low">{t('dashboard.priorityOptions.low')}</Option>
                <Option value="medium">{t('dashboard.priorityOptions.medium')}</Option>
                <Option value="high">{t('dashboard.priorityOptions.high')}</Option>
                <Option value="urgent">{t('dashboard.priorityOptions.urgent')}</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="notes"
              label={t('dashboard.modal.adminNotes')}
            >
              <TextArea rows={4} placeholder={t('dashboard.modal.adminNotesPlaceholder')} />
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
};

export default HomepagePropertyRequestsDashboard;

