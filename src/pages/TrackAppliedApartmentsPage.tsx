import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import ApplicationTracking from '../components/ApplicationTracking';
import {
  Layout,
  Card,
  Typography,
  Breadcrumb,
  Row,
  Col,
  Steps,
  Tag,
  Image,
  Space,
  Button,
  Spin,
  Empty,
  Divider
} from 'antd';
import {
  HomeOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  KeyOutlined,
  CheckOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { normalizeImageUrl } from '../utils/imageUrl';
import './TrackAppliedApartmentsPage.css';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const TrackAppliedApartmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await apartmentApplicationService.getMyApplications();
      if (response.success && response.data) {
        setApplications(Array.isArray(response.data) ? response.data : [response.data]);
        if (response.data.length > 0) {
          setSelectedApplication(response.data[0]);
        }
      }
    } catch (error) {
      console.error('Error loading applications:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const getStageStatus = (currentStage: string, stageKey: string, stages: any[]) => {
    const currentIndex = stages.findIndex(s => s.key === currentStage);
    const stageIndex = stages.findIndex(s => s.key === stageKey);
    
    if (stageIndex < currentIndex) {
      return 'finish'; // Completed
    } else if (stageIndex === currentIndex) {
      return 'process'; // Current
    } else {
      return 'wait'; // Pending
    }
  };

  const getStageIcon = (status: string, stageKey: string) => {
    if (status === 'finish') {
      return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
    } else if (status === 'process') {
      return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
    } else {
      return null;
    }
  };

  const getStageDate = (application: any, stageKey: string) => {
    switch (stageKey) {
      case 'application_taken':
        return application.createdAt ? dayjs(application.createdAt).format('DD MMM YYYY, hh:mm A') : null;
      case 'management_company_pass':
        return application.managementCompanyPassedAt ? dayjs(application.managementCompanyPassedAt).format('DD MMM YYYY, hh:mm A') : null;
      case 'guarantee_company_pass':
        return application.guaranteeCompanyPassedAt ? dayjs(application.guaranteeCompanyPassedAt).format('DD MMM YYYY, hh:mm A') : null;
      case 'moving_date_set':
        return application.movingDate ? dayjs(application.movingDate).format('DD MMM YYYY') : null;
      case 'contract_started':
        return application.contractStartDate ? dayjs(application.contractStartDate).format('DD MMM YYYY') : null;
      case 'completed':
        return application.contractStartDate ? dayjs(application.contractStartDate).format('DD MMM YYYY') : null;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ padding: '50px', textAlign: 'center' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  if (applications.length === 0) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ padding: '50px' }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/user-dashboard')}
            style={{ marginBottom: 24 }}
          >
            Back to Dashboard
          </Button>
          <Card>
            <Empty 
              description="No apartment applications found"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </Card>
        </Content>
      </Layout>
    );
  }

  const stages = [
    { 
      key: 'application_taken', 
      title: 'Application Submitted',
      icon: <FileTextOutlined />
    },
    { 
      key: 'management_company_examination', 
      title: 'Management Company',
      icon: <ClockCircleOutlined />
    },
    { 
      key: 'management_company_pass', 
      title: 'Management Passed',
      icon: <CheckCircleOutlined />
    },
    { 
      key: 'guarantee_company_examination', 
      title: 'Guarantee Company',
      icon: <ClockCircleOutlined />
    },
    { 
      key: 'guarantee_company_pass', 
      title: 'Guarantee Passed',
      icon: <CheckCircleOutlined />
    },
    { 
      key: 'moving_date_set', 
      title: 'Moving Date Set',
      icon: <CalendarOutlined />
    },
    { 
      key: 'contract_started', 
      title: 'Contract Started',
      icon: <KeyOutlined />
    },
    { 
      key: 'completed', 
      title: 'Completed',
      icon: <CheckOutlined />
    }
  ];

  const currentApplication = selectedApplication || applications[0];
  const trackingStage = currentApplication.trackingStage || 'application_taken';

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Content style={{ padding: '40px 20px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        {/* Back Button */}
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/user-dashboard')}
          style={{ marginBottom: 24 }}
        >
          Back to Dashboard
        </Button>

        {/* Page Title */}
        <div style={{ marginBottom: 24 }}>
          <Title level={2} style={{ marginBottom: 8, color: '#262626' }}>
            Track Your Apartment Application
          </Title>
          <Breadcrumb
            items={[
              { title: <HomeOutlined />, href: '/' },
              { title: 'User Dashboard', href: '/user-dashboard' },
              { title: 'Track Application' }
            ]}
          />
        </div>

        {/* Application Selection */}
        {applications.length > 1 && (
          <Card style={{ marginBottom: 24 }}>
            <Text strong style={{ marginRight: 16 }}>Select Application:</Text>
            <Space wrap>
              {applications.map((app: any) => (
                <Button
                  key={app._id}
                  type={selectedApplication?._id === app._id ? 'primary' : 'default'}
                  onClick={() => setSelectedApplication(app)}
                >
                  {app.apartment?.title || 'Application'} - {app.status}
                </Button>
              ))}
            </Space>
          </Card>
        )}

        {/* Order Status Card */}
        <Card 
          className="tracking-card"
          style={{ marginBottom: 24 }}
        >
          <div style={{ marginBottom: 24 }}>
            <Title level={4} style={{ marginBottom: 8 }}>
              Application Status
            </Title>
            <Text type="secondary">
              Application ID: #{currentApplication._id?.substring(0, 12).toUpperCase() || 'N/A'}
            </Text>
          </div>

          {/* Progress Steps - Horizontal Layout */}
          <div className="tracking-steps-container">
          <Steps
            direction="horizontal"
            current={stages.findIndex(s => s.key === trackingStage)}
            status={currentApplication.status === 'rejected' ? 'error' : 'process'}
            items={stages.map((stage, index) => {
              const status = getStageStatus(trackingStage, stage.key, stages);
              const date = getStageDate(currentApplication, stage.key);
              const isCompleted = index < stages.findIndex(s => s.key === trackingStage);
              const isCurrent = stage.key === trackingStage;

              return {
                title: (
                  <div>
                    <div style={{ marginBottom: 4 }}>
                      <Text strong={isCurrent} style={{ 
                        color: isCompleted ? '#52c41a' : isCurrent ? '#1890ff' : '#8c8c8c'
                      }}>
                        {stage.title}
                      </Text>
                    </div>
                    {date && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {date}
                      </Text>
                    )}
                    {!date && isCurrent && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        In Progress
                      </Text>
                    )}
                    {!date && !isCurrent && index > stages.findIndex(s => s.key === trackingStage) && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Expected
                      </Text>
                    )}
                  </div>
                ),
                icon: getStageIcon(status, stage.key),
                status: status as any
              };
            })}
          />
          </div>
        </Card>

        {/* Apartment Details Card */}
        <Card className="tracking-card" style={{ marginBottom: 24 }}>
          <Title level={4} style={{ marginBottom: 24 }}>Apartment Details</Title>
          {currentApplication.apartment && (
            <Row gutter={[24, 24]}>
              <Col xs={24} sm={8}>
                {currentApplication.apartment.images && currentApplication.apartment.images.length > 0 ? (
                  <Image
                    src={normalizeImageUrl(currentApplication.apartment.images[0])}
                    alt={currentApplication.apartment.title}
                    style={{ width: '100%', borderRadius: 8 }}
                    preview={false}
                  />
                ) : (
                  <div style={{ 
                    width: '100%', 
                    height: 200, 
                    background: '#f0f0f0', 
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Text type="secondary">No Image</Text>
                  </div>
                )}
              </Col>
              <Col xs={24} sm={16}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div>
                    <Text strong style={{ fontSize: '18px' }}>
                      {currentApplication.apartment.title || 'Apartment'}
                    </Text>
                  </div>
                  <div>
                    <Text type="secondary">Location: </Text>
                    <Text>{currentApplication.apartment.location || 'N/A'}</Text>
                  </div>
                  <div>
                    <Text type="secondary">Rent: </Text>
                    <Text strong>¥{currentApplication.apartment.rent?.toLocaleString() || '0'}/month</Text>
                  </div>
                  <div>
                    <Text type="secondary">Layout: </Text>
                    <Text>{currentApplication.apartment.layout || 'N/A'}</Text>
                  </div>
                  <div>
                    <Text type="secondary">Status: </Text>
                    <Tag color={
                      currentApplication.status === 'approved' ? 'green' :
                      currentApplication.status === 'rejected' ? 'red' :
                      currentApplication.status === 'under_review' ? 'blue' : 'orange'
                    }>
                      {currentApplication.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
                    </Tag>
                  </div>
                </Space>
              </Col>
            </Row>
          )}
        </Card>

        {/* Additional Information */}
        <Card className="tracking-card">
          <Title level={4} style={{ marginBottom: 24 }}>Application Information</Title>
          <Row gutter={[24, 16]}>
            <Col xs={24} sm={12}>
              <Text type="secondary">Application Date:</Text>
              <br />
              <Text strong>
                {currentApplication.createdAt ? dayjs(currentApplication.createdAt).format('MMMM DD, YYYY') : 'N/A'}
              </Text>
            </Col>
            {currentApplication.movingDate && (
              <Col xs={24} sm={12}>
                <Text type="secondary">Moving Date:</Text>
                <br />
                <Text strong>
                  {dayjs(currentApplication.movingDate).format('MMMM DD, YYYY')}
                </Text>
              </Col>
            )}
            {currentApplication.contractStartDate && (
              <Col xs={24} sm={12}>
                <Text type="secondary">Contract Start Date:</Text>
                <br />
                <Text strong>
                  {dayjs(currentApplication.contractStartDate).format('MMMM DD, YYYY')}
                </Text>
              </Col>
            )}
            {currentApplication.reviewNotes && (
              <Col xs={24}>
                <Divider />
                <Text type="secondary">Review Notes:</Text>
                <br />
                <Text>{currentApplication.reviewNotes}</Text>
              </Col>
            )}
          </Row>
        </Card>
      </Content>
    </Layout>
  );
};

export default TrackAppliedApartmentsPage;

