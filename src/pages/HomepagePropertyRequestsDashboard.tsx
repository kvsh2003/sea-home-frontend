import React, { useState, useEffect } from 'react';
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
      message.error('Failed to load property requests');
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
      
      message.success('Request updated successfully');
      setEditModalVisible(false);
      loadRequests();
    } catch (error) {
      console.error('Error updating request:', error);
      message.error('Failed to update request');
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this request?',
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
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
          
          message.success('Request deleted successfully');
          loadRequests();
        } catch (error) {
          console.error('Error deleting request:', error);
          message.error('Failed to delete request');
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
      title: 'Customer',
      key: 'customer',
      render: (record: HomepagePropertyRequest) => (
        <Space direction="vertical" size="small">
          <Text strong>{record.customerName}</Text>
          <Text type="secondary">{record.customerEmail}</Text>
        </Space>
      )
    },
    {
      title: 'Request Details',
      key: 'details',
      render: (record: HomepagePropertyRequest) => (
        <Space direction="vertical" size="small">
          <Text>Budget: {record.rentBudget}</Text>
          <Text>Layout: {record.layout}</Text>
          <Text>City: {record.city}</Text>
        </Space>
      )
    },
    {
      title: 'Residents',
      dataIndex: 'residents',
      key: 'residents',
      render: (residents: string, record: HomepagePropertyRequest) => (
        <Space direction="vertical" size="small">
          <Text>{residents}</Text>
          {record.numberOfPersons && (
            <Text type="secondary">{record.numberOfPersons} persons</Text>
          )}
          {record.hasChildrenUnder10 && (
            <Text type="secondary">
              Children under 10: {record.hasChildrenUnder10 === 'yes' ? 'Yes' : 'No'}
            </Text>
          )}
        </Space>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status.replace('_', ' ').toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {priority.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <Text>{dayjs(date).format('MMM DD, YYYY')}</Text>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: HomepagePropertyRequest) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewRequest(record)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditRequest(record)}
            />
          </Tooltip>
          <Tooltip title="Delete">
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
          <Title level={2}>Access Denied</Title>
          <Paragraph>You need admin privileges to access this page.</Paragraph>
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
            Homepage Property Requests Dashboard
          </Title>
        </div>
        <Space>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={loadRequests}
            style={{ color: 'white', borderColor: 'white' }}
          >
            Refresh
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px' }}>
        {/* Stats Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Requests"
                value={stats.total || 0}
                prefix={<HomeOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending"
                value={stats.pending || 0}
                prefix={<UserOutlined style={{ color: '#faad14' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="In Progress"
                value={stats.inProgress || 0}
                prefix={<CalendarOutlined style={{ color: '#52c41a' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Completed"
                value={stats.completed || 0}
                prefix={<HomeOutlined style={{ color: '#722ed1' }} />}
              />
            </Card>
          </Col>
        </Row>

        {/* Requests Table */}
        <Card title="Property Requests" extra={
          <Space>
            <Button icon={<FilterOutlined />}>Filter</Button>
            <Button icon={<ExportOutlined />}>Export</Button>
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
          title="Property Request Details"
          open={viewModalVisible}
          onCancel={() => setViewModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setViewModalVisible(false)}>
              Close
            </Button>
          ]}
          width={800}
        >
          {selectedRequest && (
            <Descriptions column={2} bordered>
              <Descriptions.Item label="Customer Name" span={2}>
                {selectedRequest.customerName}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedRequest.customerEmail}
              </Descriptions.Item>
              <Descriptions.Item label="Request Date">
                {dayjs(selectedRequest.requestDate).format('MMM DD, YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Rent Budget">
                {selectedRequest.rentBudget}
              </Descriptions.Item>
              <Descriptions.Item label="Initial Cost">
                {selectedRequest.initialCost}
              </Descriptions.Item>
              <Descriptions.Item label="Residents">
                {selectedRequest.residents}
              </Descriptions.Item>
              <Descriptions.Item label="Move-in Date">
                {selectedRequest.moveInDate}
              </Descriptions.Item>
              <Descriptions.Item label="Layout">
                {selectedRequest.layout}
              </Descriptions.Item>
              <Descriptions.Item label="Japanese Level">
                {selectedRequest.japaneseLevel}
              </Descriptions.Item>
              <Descriptions.Item label="Visa Type">
                {selectedRequest.visaType}
              </Descriptions.Item>
              <Descriptions.Item label="City">
                {selectedRequest.city}
              </Descriptions.Item>
              <Descriptions.Item label="Station">
                {selectedRequest.stationName || 'Not specified'}
              </Descriptions.Item>
              {selectedRequest.numberOfPersons && (
                <Descriptions.Item label="Number of Persons">
                  {selectedRequest.numberOfPersons}
                </Descriptions.Item>
              )}
              {selectedRequest.hasChildrenUnder10 && (
                <Descriptions.Item label="Children Under 10">
                  {selectedRequest.hasChildrenUnder10 === 'yes' ? 'Yes' : 'No'}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Status" span={2}>
                <Tag color={getStatusColor(selectedRequest.status)}>
                  {selectedRequest.status.replace('_', ' ').toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Priority" span={2}>
                <Tag color={getPriorityColor(selectedRequest.priority)}>
                  {selectedRequest.priority.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              {selectedRequest.additionalNotes && (
                <Descriptions.Item label="Additional Notes" span={2}>
                  {selectedRequest.additionalNotes}
                </Descriptions.Item>
              )}
            </Descriptions>
          )}
        </Modal>

        {/* Edit Request Modal */}
        <Modal
          title="Edit Property Request"
          open={editModalVisible}
          onCancel={() => setEditModalVisible(false)}
          footer={[
            <Button key="cancel" onClick={() => setEditModalVisible(false)}>
              Cancel
            </Button>,
            <Button key="submit" type="primary" onClick={() => editForm.submit()}>
              Update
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
              label="Status"
              rules={[{ required: true, message: 'Please select status' }]}
            >
              <Select>
                <Option value="pending">Pending</Option>
                <Option value="assigned">Assigned</Option>
                <Option value="in_progress">In Progress</Option>
                <Option value="completed">Completed</Option>
                <Option value="cancelled">Cancelled</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="priority"
              label="Priority"
              rules={[{ required: true, message: 'Please select priority' }]}
            >
              <Select>
                <Option value="low">Low</Option>
                <Option value="medium">Medium</Option>
                <Option value="high">High</Option>
                <Option value="urgent">Urgent</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="notes"
              label="Admin Notes"
            >
              <TextArea rows={4} placeholder="Add admin notes..." />
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
};

export default HomepagePropertyRequestsDashboard;

