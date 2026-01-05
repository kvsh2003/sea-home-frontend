import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
import ApplicationTracking from '../components/ApplicationTracking';

const { Title, Text, Paragraph } = Typography;
const { Header, Content } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const AppliedApartmentsDashboard: React.FC = () => {
  const { t } = useTranslation();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.current, pagination.pageSize, filters.status, filters.search, filters.sortBy, filters.sortOrder]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await apartmentApplicationAdminService.getAllApplications({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters
      });

      // Handle different response structures
      console.log('📋 Applications response:', response);
      
      if (response && response.success === true) {
        const apps = response.data || [];
        setApplications(Array.isArray(apps) ? apps : []);
        setPagination(prev => ({
          ...prev,
          total: response.pagination?.total || (Array.isArray(apps) ? apps.length : 0)
        }));
      } else if (Array.isArray(response)) {
        // If response is directly an array
        setApplications(response);
        setPagination(prev => ({
          ...prev,
          total: response.length
        }));
      } else if (response && response.data && Array.isArray(response.data)) {
        // If response has data property
        setApplications(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.pagination?.total || response.data.length
        }));
      } else {
        console.error('Unexpected response structure:', response);
        message.warning('No applications found or unexpected response format');
        setApplications([]);
      }
    } catch (error: any) {
      console.error('Error loading applications:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to load applications';
      message.error(errorMessage);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (application: ApartmentApplication) => {
    try {
      setLoading(true);
      // Fetch full doc by id to get nested sections
      const response = await apartmentApplicationAdminService.getApplicationById(application._id);
      const fullDoc = response?.data || application;
      setSelectedApplication(fullDoc as any);
      setDetailsVisible(true);
    } catch (e) {
      // Fallback to given record if fetch fails
      setSelectedApplication(application);
      setDetailsVisible(true);
    } finally {
      setLoading(false);
    }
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
        // Reload selected application to show updated data
        if (selectedApplication._id) {
          const updatedApp = await apartmentApplicationAdminService.getApplicationById(selectedApplication._id);
          if (updatedApp.success && updatedApp.data) {
            setSelectedApplication(updatedApp.data as any);
          }
        }
      }
    } catch (error: any) {
      message.error('Failed to update application status');
      console.error('Error updating status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTracking = async (
    applicationId: string,
    trackingStage: string,
    movingDate?: string,
    contractStartDate?: string
  ) => {
    try {
      setLoading(true);
      const response = await apartmentApplicationAdminService.updateApplicationTracking(
        applicationId,
        trackingStage,
        movingDate,
        contractStartDate
      );

      if (response.success) {
        message.success('Tracking stage updated successfully');
        loadApplications();
        // Reload selected application to show updated data
        if (selectedApplication && selectedApplication._id === applicationId) {
          const updatedApp = await apartmentApplicationAdminService.getApplicationById(applicationId);
          if (updatedApp.success && updatedApp.data) {
            setSelectedApplication(updatedApp.data as any);
          }
        }
      }
    } catch (error: any) {
      message.error('Failed to update tracking stage');
      console.error('Error updating tracking:', error);
      throw error;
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

  // Normalize emergency contact shapes from different data versions
  const normalizeContact = (
    primary: any,
    legacyCombined?: any,
    nested?: any
  ) => {
    const src = primary || nested || {};
    const legacy = legacyCombined || {};
    return {
      name: src.name || legacy.name || '',
      japaneseName: src.japaneseName || '',
      gender: src.gender || legacy.gender || '',
      dateOfBirth: src.dateOfBirth || legacy.dateOfBirth || '',
      address: src.address || legacy.address || '',
      relationship: src.relationship || legacy.relationship || '',
      phone: src.phone || legacy.phone || ''
    };
  };

  const findEmergencyContactCandidate = (app: any, type: 'japan' | 'home') => {
    if (!app) return null;
    const pi = app.personalInfo || {};
    // Direct known locations
    const direct = type === 'japan' ? app.emergencyContactJapan : app.emergencyContactHomeCountry;
    const nested = type === 'japan' ? pi.emergencyContactJapan : pi.emergencyContactHomeCountry;
    if (direct && typeof direct === 'object') return direct;
    if (nested && typeof nested === 'object') return nested;
    // Legacy combined
    if (app.emergencyContact && typeof app.emergencyContact === 'object') return app.emergencyContact;
    // Heuristic: scan personalInfo for keys
    for (const [key, value] of Object.entries(pi)) {
      const k = key.toLowerCase();
      if (
        k.includes('emergency') &&
        ((type === 'japan' && k.includes('japan')) || (type === 'home' && (k.includes('home') || k.includes('country')))) &&
        value && typeof value === 'object'
      ) {
        return value;
      }
    }
    // Heuristic: scan top-level keys for emergency contact shapes
    for (const [key, value] of Object.entries(app)) {
      const k = key.toLowerCase();
      if (
        k.includes('emergency') &&
        ((type === 'japan' && k.includes('japan')) || (type === 'home' && (k.includes('home') || k.includes('country')))) &&
        value && typeof value === 'object'
      ) {
        return value as any;
      }
    }
    return null;
  };

  const columns: ColumnsType<ApartmentApplication> = [
    {
      title: 'Applicant',
      key: 'applicant',
      render: (_, record: any) => {
        const firstName = record.personalInfo?.firstName;
        const lastName = record.personalInfo?.lastName;
        const displayName = record.applicantName || [firstName, lastName].filter(Boolean).join(' ') || 'No Name';
        const email = record.email || record.personalInfo?.email || 'No Email';
        return (
          <Space>
            <Avatar icon={<UserOutlined />} />
            <div>
              <div style={{ fontWeight: 'bold' }}>{displayName}</div>
              <Text type="secondary" style={{ fontSize: '12px' }}>{email}</Text>
            </div>
          </Space>
        );
      },
    },
    {
      title: 'Apartment',
      key: 'apartment',
      render: (_: any, record: any) => {
        const apartment = record.apartment;
        if (!apartment) {
          return <Text type="secondary">-</Text>;
        }
        const apartmentName = typeof apartment === 'object' ? apartment.title : 'Unknown';
        const apartmentLocation = typeof apartment === 'object' ? apartment.location : '';
        return (
          <div>
            <div style={{ fontWeight: 'bold' }}>
              <HomeOutlined style={{ marginRight: 4, color: '#1890ff' }} />
              {apartmentName}
            </div>
            {apartmentLocation && (
              <Text type="secondary" style={{ fontSize: '12px' }}>{apartmentLocation}</Text>
            )}
          </div>
        );
      },
    },
    {
      title: 'Phone',
      key: 'phone',
      render: (_: any, record: any) => record.phone || record.personalInfo?.phone || '-',
    },
    {
      title: 'Nationality',
      key: 'nationality',
      render: (_: any, record: any) => {
        const nationality = record.nationality || record.personalInfo?.nationality || '-';
        return nationality;
      },
    },
    {
      title: 'Company',
      key: 'company',
      render: (_: any, record: any) => {
        const company = record.employmentInfo?.companyName || record.companyName || '-';
        return company;
      },
    },
    {
      title: 'Monthly Income',
      key: 'income',
      render: (_: any, record: any) => {
        const income = record.employmentInfo?.monthlySalary || record.monthlyIncome || record.monthlySalary;
        return income ? `¥${Number(income).toLocaleString()}` : '-';
      },
    },
    {
      title: 'Move-in Date',
      key: 'moveInDate',
      render: (_: any, record: any) => {
        const date = record.moveInDate || record.personalInfo?.desiredMoveInDate;
        return date ? dayjs(date).format('MMM DD, YYYY') : '-';
      },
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
      key: 'submittedAt',
      render: (_: any, record: any) => {
        const date = record.submittedAt || record.createdAt;
        return date ? (
          <div>
            <div>{dayjs(date).format('MMM DD, YYYY')}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>{dayjs(date).format('HH:mm')}</Text>
          </div>
        ) : '-';
      },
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
        <Title level={3} style={{ color: '#1890ff', margin: 0 }}>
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
      >
        {selectedApplication && (
          <div>
            {/* Application Tracking */}
            <ApplicationTracking
              application={selectedApplication}
              showDetails={true}
              isAdmin={true}
              onUpdateTracking={handleUpdateTracking}
            />
            <Divider />
            
            <Card title="Personal Information" style={{ marginBottom: 16 }}>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="Desired Move-In Date">
                  {((selectedApplication as any).personalInfo?.desiredMoveInDate) ? dayjs((selectedApplication as any).personalInfo.desiredMoveInDate).format('MMM DD, YYYY') : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Note" span={1}>
                  Application process will take two to three weeks
                </Descriptions.Item>
                <Descriptions.Item label="First Name">
                  {(selectedApplication as any).personalInfo?.firstName || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Last Name">
                  {(selectedApplication as any).personalInfo?.lastName || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Japanese Name">
                  {(selectedApplication as any).personalInfo?.japaneseName || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Japanese Name (Katakana)">
                  {(selectedApplication as any).personalInfo?.japaneseNameKatakana || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Date of Birth">
                  {((selectedApplication as any).personalInfo?.dateOfBirth) ? dayjs((selectedApplication as any).personalInfo.dateOfBirth).format('MMM DD, YYYY') : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Age">
                  {(selectedApplication as any).personalInfo?.age ?? '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Marital Status">
                  {(selectedApplication as any).personalInfo?.maritalStatus || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Email Address">
                  {(selectedApplication as any).personalInfo?.email || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Phone Number">
                  {(selectedApplication as any).personalInfo?.phone || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Current Address" span={2}>
                  {(selectedApplication as any).personalInfo?.currentAddress || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Current Home Type">
                  {(selectedApplication as any).personalInfo?.currentHomeType || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Current Monthly Rent">
                  {(selectedApplication as any).personalInfo?.currentRent ? `¥${Number((selectedApplication as any).personalInfo.currentRent).toLocaleString()}` : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="How long lived at this address?">
                  {(selectedApplication as any).personalInfo?.howLongAtCurrentAddress || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Years in Japan">
                  {(selectedApplication as any).personalInfo?.yearsInJapan ?? '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Reason for Moving" span={2}>
                  {(selectedApplication as any).personalInfo?.reasonForMoving || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Insurance Type">
                  {(selectedApplication as any).personalInfo?.insuranceType || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Other Insurance Type">
                  {(selectedApplication as any).personalInfo?.otherInsuranceType || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="Employment Details" style={{ marginBottom: 16 }}>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="Occupation">
                  {(selectedApplication as any).employmentInfo?.occupation || (selectedApplication as any).jobTitle || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Company Name">
                  {(selectedApplication as any).employmentInfo?.companyName || (selectedApplication as any).companyName || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Company Phone">
                  {(selectedApplication as any).employmentInfo?.companyPhone || (selectedApplication as any).companyPhone || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Company Address" span={2}>
                  {(selectedApplication as any).employmentInfo?.companyAddress || (selectedApplication as any).workAddress || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Industry Category">
                  {(selectedApplication as any).employmentInfo?.industryCategory || (selectedApplication as any).industryCategory || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Other Industry Category">
                  {(selectedApplication as any).employmentInfo?.otherIndustryCategory || (selectedApplication as any).otherIndustryCategory || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Department">
                  {(selectedApplication as any).employmentInfo?.department || (selectedApplication as any).department || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Monthly Salary">
                  {((selectedApplication as any).employmentInfo?.monthlySalary || (selectedApplication as any).monthlyIncome)
                    ? `¥${Number((selectedApplication as any).employmentInfo?.monthlySalary ?? (selectedApplication as any).monthlyIncome).toLocaleString()}`
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Yearly Salary">
                  {((selectedApplication as any).employmentInfo?.yearlySalary)
                    ? `¥${Number((selectedApplication as any).employmentInfo.yearlySalary).toLocaleString()}`
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Years at Company">
                  {((selectedApplication as any).employmentInfo?.yearsAtCompany ?? (selectedApplication as any).yearsAtCompany) ?? '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="Emergency Contact (Japan)" style={{ marginBottom: 16 }}>
              {(() => {
                const app: any = selectedApplication;
                const candidate = findEmergencyContactCandidate(app, 'japan');
                const contact = normalizeContact(
                  candidate,
                  app.emergencyContact,
                  app.personalInfo?.emergencyContactJapan
                );
                return (
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Name">{contact.name || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Japanese Name">{contact.japaneseName || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Gender">{contact.gender || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Date of Birth">
                      {contact.dateOfBirth ? dayjs(contact.dateOfBirth).format('MMM DD, YYYY') : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Address" span={2}>{contact.address || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Relationship">{contact.relationship || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Phone Number">{contact.phone || '-'}</Descriptions.Item>
                  </Descriptions>
                );
              })()}
            </Card>

            <Card title="Emergency Contact (Home Country)" style={{ marginBottom: 16 }}>
              {(() => {
                const app: any = selectedApplication;
                const candidate = findEmergencyContactCandidate(app, 'home');
                const contact = normalizeContact(
                  candidate,
                  app.emergencyContact,
                  app.personalInfo?.emergencyContactHomeCountry
                );
                return (
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Name">{contact.name || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Japanese Name">{contact.japaneseName || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Gender">{contact.gender || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Date of Birth">
                      {contact.dateOfBirth ? dayjs(contact.dateOfBirth).format('MMM DD, YYYY') : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Address" span={2}>{contact.address || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Relationship">{contact.relationship || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Phone Number">{contact.phone || '-'}</Descriptions.Item>
                  </Descriptions>
                );
              })()}
            </Card>

            <Card title="Apartment Information" style={{ marginBottom: 16 }}>
              {(() => {
                const app: any = selectedApplication;
                const apartment = app.apartment;
                if (!apartment) {
                  return <Alert message="Apartment information not available" type="warning" />;
                }
                const apt = typeof apartment === 'object' ? apartment : {};
                return (
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Apartment Name" span={2}>
                      <Text strong>{apt.title || '-'}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Location">
                      {apt.location || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Address">
                      {apt.propertyAddress || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Layout">
                      {apt.layout || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Area">
                      {apt.area ? `${apt.area} sqm` : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Monthly Rent">
                      {apt.rent ? `¥${Number(apt.rent).toLocaleString()}` : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Description" span={2}>
                      {apt.description || '-'}
                    </Descriptions.Item>
                  </Descriptions>
                );
              })()}
            </Card>

            <Card title="Documents">
              <Alert
                message="Documents Information"
                description="Required documents will be sent by the applicant via email through the Seamail system after application submission."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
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
