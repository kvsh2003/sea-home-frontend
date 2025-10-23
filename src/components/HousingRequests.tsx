import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Table,
  Card,
  Tag,
  Button,
  Space,
  Modal,
  Descriptions,
  message,
  Popconfirm,
  Select,
  Typography,
  Badge,
  Tooltip,
  Row,
  Col,
  Statistic
} from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  TeamOutlined,
  GlobalOutlined,
  IdcardOutlined
} from '@ant-design/icons';
import housingRequestService, { HousingRequest } from '../services/housingRequestService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

interface HousingRequestsProps {
  style?: React.CSSProperties;
}

const HousingRequests: React.FC<HousingRequestsProps> = ({ style }) => {
  const { t } = useTranslation();
  const [housingRequests, setHousingRequests] = useState<HousingRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<HousingRequest | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Load housing requests
  const loadHousingRequests = async () => {
    try {
      setLoading(true);
      const response = await housingRequestService.getAllHousingRequests();
      if (response.success && response.data) {
        setHousingRequests(Array.isArray(response.data) ? response.data : []);
      } else {
        setHousingRequests([]);
      }
    } catch (error) {
      console.error('Error loading housing requests:', error);
      message.error('Failed to load housing requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHousingRequests();
  }, []);

  // Update request status
  const handleStatusUpdate = async (requestId: string, newStatus: HousingRequest['status']) => {
    try {
      const response = await housingRequestService.updateHousingRequestStatus(requestId, newStatus);
      if (response.success) {
        message.success('Request status updated successfully');
        loadHousingRequests();
      } else {
        message.error(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      message.error('Failed to update request status');
    }
  };

  // Delete request
  const handleDeleteRequest = async (requestId: string) => {
    try {
      const response = await housingRequestService.deleteHousingRequest(requestId);
      if (response.success) {
        message.success('Request deleted successfully');
        loadHousingRequests();
      } else {
        message.error(response.message || 'Failed to delete request');
      }
    } catch (error) {
      console.error('Error deleting request:', error);
      message.error('Failed to delete request');
    }
  };

  // View request details
  const handleViewDetails = (request: HousingRequest) => {
    setSelectedRequest(request);
    setModalVisible(true);
  };

  // Get status color
  const getStatusColor = (status: HousingRequest['status']) => {
    switch (status) {
      case 'pending':
        return 'orange';
      case 'in_progress':
        return 'blue';
      case 'completed':
        return 'green';
      case 'cancelled':
        return 'red';
      default:
        return 'default';
    }
  };

  // Get status icon
  const getStatusIcon = (status: HousingRequest['status']) => {
    switch (status) {
      case 'pending':
        return <ClockCircleOutlined />;
      case 'in_progress':
        return <ExclamationCircleOutlined />;
      case 'completed':
        return <CheckCircleOutlined />;
      case 'cancelled':
        return <ExclamationCircleOutlined />;
      default:
        return <ClockCircleOutlined />;
    }
  };

  // Table columns
  const columns = [
    {
      title: 'Customer',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (text: string, record: HousingRequest) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.customerEmail}</div>
        </div>
      )
    },
    {
      title: 'Budget',
      key: 'budget',
      render: (record: HousingRequest) => (
        <div>
          <div><DollarOutlined /> Rent: {record.rentBudget}</div>
          <div><DollarOutlined /> Initial: {record.initialCost}</div>
        </div>
      )
    },
    {
      title: 'Location',
      key: 'location',
      render: (record: HousingRequest) => (
        <div>
          <div><EnvironmentOutlined /> {record.city}</div>
          {record.stationName && <div style={{ fontSize: '12px', color: '#666' }}>Station: {record.stationName}</div>}
        </div>
      )
    },
    {
      title: 'Requirements',
      key: 'requirements',
      render: (record: HousingRequest) => (
        <div>
          <div><HomeOutlined /> {record.layout}</div>
          <div><TeamOutlined /> {record.residents}</div>
          {record.numberOfPersons && <div style={{ fontSize: '12px', color: '#666' }}>Persons: {record.numberOfPersons}</div>}
        </div>
      )
    },
    {
      title: 'Move-in Date',
      dataIndex: 'moveInDate',
      key: 'moveInDate',
      render: (date: string) => (
        <div>
          <CalendarOutlined /> {dayjs(date).format('YYYY-MM-DD')}
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: HousingRequest['status']) => (
        <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
          {status.toUpperCase().replace('_', ' ')}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: HousingRequest) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          <Select
            value={record.status}
            onChange={(value) => handleStatusUpdate(record._id!, value)}
            style={{ width: 120 }}
            size="small"
          >
            <Option value="pending">Pending</Option>
            <Option value="in_progress">In Progress</Option>
            <Option value="completed">Completed</Option>
            <Option value="cancelled">Cancelled</Option>
          </Select>
          <Popconfirm
            title="Are you sure you want to delete this request?"
            onConfirm={() => handleDeleteRequest(record._id!)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Get statistics
  const getStats = () => {
    const total = housingRequests.length;
    const pending = housingRequests.filter(r => r.status === 'pending').length;
    const inProgress = housingRequests.filter(r => r.status === 'in_progress').length;
    const completed = housingRequests.filter(r => r.status === 'completed').length;
    const cancelled = housingRequests.filter(r => r.status === 'cancelled').length;

    return { total, pending, inProgress, completed, cancelled };
  };

  const stats = getStats();

  return (
    <div style={style}>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <HomeOutlined />
            Housing Requests
            <Badge count={stats.total} style={{ backgroundColor: '#1890ff' }} />
          </div>
        }
        extra={
          <Button onClick={loadHousingRequests} loading={loading}>
            Refresh
          </Button>
        }
      >
        {/* Statistics */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={6}>
            <Card size="small">
              <Statistic
                title="Total Requests"
                value={stats.total}
                prefix={<HomeOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card size="small">
              <Statistic
                title="Pending"
                value={stats.pending}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card size="small">
              <Statistic
                title="In Progress"
                value={stats.inProgress}
                prefix={<ExclamationCircleOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card size="small">
              <Statistic
                title="Completed"
                value={stats.completed}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={housingRequests}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} requests`
          }}
          scroll={{ x: 1200 }}
        />

        {/* Details Modal */}
        <Modal
          title="Housing Request Details"
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          width={800}
        >
          {selectedRequest && (
            <div>
              {/* Customer Information */}
              <Descriptions title="Customer Information" bordered column={2}>
                <Descriptions.Item label="Name">
                  {selectedRequest.customerName}
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  {selectedRequest.customerEmail}
                </Descriptions.Item>
                <Descriptions.Item label="Request Date">
                  {dayjs(selectedRequest.requestDate).format('YYYY-MM-DD HH:mm')}
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <Tag color={getStatusColor(selectedRequest.status)} icon={getStatusIcon(selectedRequest.status)}>
                    {selectedRequest.status.toUpperCase().replace('_', ' ')}
                  </Tag>
                </Descriptions.Item>
              </Descriptions>

              {/* Budget Information */}
              <Descriptions title="Budget Information" bordered column={2} style={{ marginTop: 24 }}>
                <Descriptions.Item label="Rent Budget">
                  {selectedRequest.rentBudget}
                </Descriptions.Item>
                <Descriptions.Item label="Initial Cost">
                  {selectedRequest.initialCost}
                </Descriptions.Item>
              </Descriptions>

              {/* Location Information */}
              <Descriptions title="Location Information" bordered column={2} style={{ marginTop: 24 }}>
                <Descriptions.Item label="City">
                  {selectedRequest.city}
                </Descriptions.Item>
                <Descriptions.Item label="Station">
                  {selectedRequest.stationName || 'Not specified'}
                </Descriptions.Item>
              </Descriptions>

              {/* Requirements */}
              <Descriptions title="Requirements" bordered column={2} style={{ marginTop: 24 }}>
                <Descriptions.Item label="Residents">
                  {selectedRequest.residents}
                </Descriptions.Item>
                <Descriptions.Item label="Number of Persons">
                  {selectedRequest.numberOfPersons || 'Not specified'}
                </Descriptions.Item>
                <Descriptions.Item label="Layout">
                  {selectedRequest.layout}
                </Descriptions.Item>
                <Descriptions.Item label="Move-in Date">
                  {dayjs(selectedRequest.moveInDate).format('YYYY-MM-DD')}
                </Descriptions.Item>
                <Descriptions.Item label="Japanese Level">
                  {selectedRequest.japaneseLevel}
                </Descriptions.Item>
                <Descriptions.Item label="Visa Type">
                  {selectedRequest.visaType}
                </Descriptions.Item>
                {selectedRequest.hasChildrenUnder10 && (
                  <Descriptions.Item label="Children Under 10">
                    {selectedRequest.hasChildrenUnder10}
                  </Descriptions.Item>
                )}
              </Descriptions>

              {/* Additional Notes */}
              {selectedRequest.additionalNotes && (
                <Descriptions title="Additional Notes" bordered column={1} style={{ marginTop: 24 }}>
                  <Descriptions.Item label="Notes">
                    {selectedRequest.additionalNotes}
                  </Descriptions.Item>
                </Descriptions>
              )}
            </div>
          )}
        </Modal>
      </Card>
    </div>
  );
};

export default HousingRequests;


