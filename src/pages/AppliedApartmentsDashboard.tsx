import React, { useState, useEffect } from 'react';
import {
  Layout,
  Typography,
  Card,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Form,
  Select,
  Input,
  message,
  Row,
  Col,
  Statistic,
  Descriptions,
  Divider,
  Avatar,
  Badge,
  Spin,
  Alert,
  Drawer,
  Tooltip,
  Popconfirm,
  Tabs
} from 'antd';
import {
  UserOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined,
  PhoneOutlined,
  MailOutlined,
  HomeOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  SearchOutlined,
  ReloadOutlined,
  BankOutlined,
  IdcardOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apartmentApplicationAdminService, ApartmentApplication } from '../services/apartmentApplicationService';

const { Title, Text, Paragraph } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const AppliedApartmentsDashboard: React.FC = () => {
  const [applications, setApplications] = useState<ApartmentApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<ApartmentApplication | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    sortBy: 'submittedAt',
    sortOrder: 'desc' as 'asc' | 'desc'
  });

  const [form] = Form.useForm();

  // Load applications
  useEffect(() => {
    loadApplications();
  }, [pagination.current, pagination.pageSize, filters]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await apartmentApplicationAdminService.getAllApplications({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters
      });

      if (response.success) {
        setApplications(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.pagination?.total || response.data.length
        }));
      }
    } catch (error: any) {
      message.error('Failed to load applications');
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (application: ApartmentApplication) => {
    setSelectedApplication(application);
    setDetailsVisible(true);
  };

  const handleEditStatus = (application: ApartmentApplication) => {
    setSelectedApplication(application);
    form.setFieldsValue({
      status: application.status,
      reviewNotes: application.reviewNotes
    });
    setStatusModalVisible(true);
  };

  const handleStatusUpdate = async (values: any) => {
    if (!selectedApplication) return;

    try {
      setLoading(true);
      const response = await apartmentApplicationAdminService.updateApplicationStatus(
        selectedApplication._id,
        values.status,
        values.reviewNotes
      );

      if (response.success) {
        message.success('Application status updated successfully');
        setStatusModalVisible(false);
        loadApplications();
      }
    } catch (error: any) {
      message.error('Failed to update application status');
      console.error('Error updating status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (applicationId: string) => {
    try {
      setLoading(true);
      const response = await apartmentApplicationAdminService.deleteApplication(applicationId);

      if (response.success) {
        message.success('Application deleted successfully');
        loadApplications();
      }
    } catch (error: any) {
      message.error('Failed to delete application');
      console.error('Error deleting application:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'green';
      case 'rejected':
        return 'red';
      case 'under_review':
        return 'blue';
      case 'pending':
        return 'orange';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircleOutlined />;
      case 'rejected':
        return <CloseCircleOutlined />;
      case 'under_review':
        return <ClockCircleOutlined />;
      case 'pending':
        return <ClockCircleOutlined />;
      default:
        return <ClockCircleOutlined />;
    }
  };

  const columns: ColumnsType<ApartmentApplication> = [
    {
      title: 'Applicant',
      key: 'applicant',
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 'bold' }}>
              {record.applicantName || 'No Name'}
            </div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.email || 'No Email'}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone) => phone || '-',
    },
    {
      title: 'Nationality',
      dataIndex: 'nationality',
      key: 'nationality',
      render: (nationality) => nationality || '-',
    },
    {
      title: 'Company',
      dataIndex: 'companyName',
      key: 'company',
      render: (company) => company || '-',
    },
    {
      title: 'Monthly Income',
      dataIndex: 'monthlyIncome',
      key: 'income',
      render: (income) => income ? `¥${income.toLocaleString()}` : '-',
    },
    {
      title: 'Move-in Date',
      dataIndex: 'moveInDate',
      key: 'moveInDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY') : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Badge
          status={getStatusColor(status) as any}
          text={
            <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
              {status?.replace('_', ' ').toUpperCase() || 'PENDING'}
            </Tag>
          }
        />
      ),
      filters: [
        { text: 'Pending', value: 'pending' },
        { text: 'Under Review', value: 'under_review' },
        { text: 'Approved', value: 'approved' },
        { text: 'Rejected', value: 'rejected' }
      ],
    },
    {
      title: 'Submitted',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (date) => (
        <div>
          <div>{dayjs(date).format('MMM DD, YYYY')}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {dayjs(date).format('HH:mm')}
          </Text>
        </div>
      ),
      sorter: true,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          <Tooltip title="Update Status">
            <Button
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEditStatus(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Are you sure you want to delete this application?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <Button
                danger
                icon={<DeleteOutlined />}
                size="small"
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Header style={{
        background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center'
      }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>
          <FileTextOutlined style={{ marginRight: 12 }} />
          Applied Apartments Dashboard
        </Title>
      </Header>

      <Content style={{ padding: '24px' }}>
        {/* Statistics Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Applications"
                value={applications.length}
                prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Pending Review"
                value={applications.filter(app => app.status === 'pending').length}
                prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Under Review"
                value={applications.filter(app => app.status === 'under_review').length}
                prefix={<EyeOutlined style={{ color: '#722ed1' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Approved"
                value={applications.filter(app => app.status === 'approved').length}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card style={{ marginBottom: 24 }}>
          <Row gutter={16} align="middle">
            <Col xs={24} sm={8} md={6}>
              <Input
                placeholder="Search by name, email, company..."
                prefix={<SearchOutlined />}
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                allowClear
              />
            </Col>
            <Col xs={24} sm={8} md={4}>
              <Select
                placeholder="Filter by status"
                value={filters.status || undefined}
                onChange={(value) => setFilters(prev => ({ ...prev, status: value || '' }))}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="pending">Pending</Option>
                <Option value="under_review">Under Review</Option>
                <Option value="approved">Approved</Option>
                <Option value="rejected">Rejected</Option>
              </Select>
            </Col>
            <Col>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadApplications}
                loading={loading}
              >
                Refresh
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Applications Table */}
        <Card>
          <Table
            columns={columns}
            dataSource={applications}
            rowKey="_id"
            loading={loading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} applications`,
              onChange: (page, pageSize) => {
                setPagination(prev => ({
                  ...prev,
                  current: page,
                  pageSize: pageSize || prev.pageSize
                }));
              },
            }}
            scroll={{ x: 1200 }}
          />
        </Card>
      </Content>

      {/* Application Details Drawer */}
      <Drawer
        title="Application Details"
        width={920}
        open={detailsVisible}
        onClose={() => setDetailsVisible(false)}
        extra={
          selectedApplication && (
            <Space>
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => {
                  setDetailsVisible(false);
                  handleEditStatus(selectedApplication);
                }}
              >
                Update Status
              </Button>
            </Space>
          )
        }
      >
        {selectedApplication && (
          <div>
            {/* Application Information */}
            <Card title="Application Information" style={{ marginBottom: 16 }}>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="Applicant Name">
                  {selectedApplication.applicantName || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  {selectedApplication.email || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Phone">
                  {selectedApplication.phone || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Date of Birth">
                  {selectedApplication.dateOfBirth 
                    ? dayjs(selectedApplication.dateOfBirth).format('MMM DD, YYYY')
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Nationality">
                  {selectedApplication.nationality || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Passport Number">
                  {selectedApplication.passportNumber || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Visa Type">
                  {selectedApplication.visaType || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Visa Number">
                  {selectedApplication.visaNumber || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Visa Expiry Date">
                  {selectedApplication.visaExpiryDate 
                    ? dayjs(selectedApplication.visaExpiryDate).format('MMM DD, YYYY')
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Has Japanese Guarantor">
                  {selectedApplication.hasJapaneseGuarantor ? 'Yes' : 'No'}
                </Descriptions.Item>
                <Descriptions.Item label="Employment Status">
                  {selectedApplication.employmentStatus || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Company Name">
                  {selectedApplication.companyName || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Job Title">
                  {selectedApplication.jobTitle || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Monthly Income">
                  {selectedApplication.monthlyIncome 
                    ? `¥${selectedApplication.monthlyIncome.toLocaleString()}`
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Move-in Date">
                  {selectedApplication.moveInDate 
                    ? dayjs(selectedApplication.moveInDate).format('MMM DD, YYYY')
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Room Type">
                  {selectedApplication.roomType || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Budget Range">
                  {selectedApplication.budgetRange 
                    ? `¥${selectedApplication.budgetRange.min.toLocaleString()} - ¥${selectedApplication.budgetRange.max.toLocaleString()}`
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Lease Duration">
                  {selectedApplication.leaseDuration || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Pet Friendly">
                  {selectedApplication.petFriendly ? 'Yes' : 'No'}
                </Descriptions.Item>
                <Descriptions.Item label="Furnished">
                  {selectedApplication.furnished ? 'Yes' : 'No'}
                </Descriptions.Item>
                <Descriptions.Item label="Preferred Locations" span={2}>
                  {selectedApplication.preferredLocation?.join(', ') || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Number of Occupants">
                  {selectedApplication.numberOfOccupants || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Has Children">
                  {selectedApplication.hasChildren ? 'Yes' : 'No'}
                </Descriptions.Item>
                <Descriptions.Item label="Smoking Status">
                  {selectedApplication.smokingStatus || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Additional Requests" span={2}>
                  {selectedApplication.additionalRequests || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            {/* Emergency Contact */}
            <Card title="Emergency Contact" style={{ marginBottom: 16 }}>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="Name">
                  {selectedApplication.emergencyContact?.name || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Relationship">
                  {selectedApplication.emergencyContact?.relationship || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Phone">
                  {selectedApplication.emergencyContact?.phone || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Address">
                  {selectedApplication.emergencyContact?.address || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            {/* Guarantor Information */}
            {selectedApplication.hasJapaneseGuarantor && selectedApplication.guarantorInfo && (
              <Card title="Guarantor Information" style={{ marginBottom: 16 }}>
                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="Name">
                    {selectedApplication.guarantorInfo.name || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Relationship">
                    {selectedApplication.guarantorInfo.relationship || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    {selectedApplication.guarantorInfo.phone || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {selectedApplication.guarantorInfo.address || '-'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            )}

            {/* Application Status */}
            <Card title="Application Status">
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="Status">
                  <Tag color={getStatusColor(selectedApplication.status)}>
                    {selectedApplication.status?.replace('_', ' ').toUpperCase()}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Submitted At">
                  {dayjs(selectedApplication.submittedAt).format('MMM DD, YYYY HH:mm')}
                </Descriptions.Item>
                <Descriptions.Item label="Reviewed At">
                  {selectedApplication.reviewedAt
                    ? dayjs(selectedApplication.reviewedAt).format('MMM DD, YYYY HH:mm')
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Review Notes" span={2}>
                  {selectedApplication.reviewNotes || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </div>
        )}
      </Drawer>

      {/* Status Update Modal */}
      <Modal
        title="Update Application Status"
        open={statusModalVisible}
        onCancel={() => setStatusModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleStatusUpdate}
        >
          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Please select a status' }]}
          >
            <Select placeholder="Select status">
              <Option value="pending">Pending</Option>
              <Option value="under_review">Under Review</Option>
              <Option value="approved">Approved</Option>
              <Option value="rejected">Rejected</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="reviewNotes"
            label="Review Notes"
          >
            <TextArea
              rows={4}
              placeholder="Add notes about this status update..."
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setStatusModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                Update Status
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default AppliedApartmentsDashboard;
