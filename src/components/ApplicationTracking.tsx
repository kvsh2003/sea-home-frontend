import React from 'react';
import { Card, Timeline, Tag, Typography, Space, Progress, Row, Col, Divider, Button, Tooltip } from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  KeyOutlined,
  HomeOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

interface ApplicationTrackingProps {
  application: any;
  showDetails?: boolean;
  onUpdateStatus?: (applicationId: string, status: string) => void;
  isAdmin?: boolean;
  isAgent?: boolean;
}

const ApplicationTracking: React.FC<ApplicationTrackingProps> = ({
  application,
  showDetails = true,
  onUpdateStatus,
  isAdmin = false,
  isAgent = false
}) => {
  if (!application) return null;

  const trackingStage = application.trackingStage || 'application_taken';
  const apartment = application.apartment || {};
  
  // Define all tracking stages
  const stages = [
    { 
      key: 'application_taken', 
      label: 'Application Submitted', 
      icon: <FileTextOutlined />,
      description: 'Your application has been received'
    },
    { 
      key: 'management_company_examination', 
      label: 'Management Company Examination', 
      icon: <ClockCircleOutlined />,
      description: 'Management company is reviewing your application'
    },
    { 
      key: 'management_company_pass', 
      label: 'Management Company Passed', 
      icon: <CheckCircleOutlined />,
      description: 'Management company approved your application'
    },
    { 
      key: 'guarantee_company_examination', 
      label: 'Guarantee Company Examination', 
      icon: <ClockCircleOutlined />,
      description: 'Guarantee company is reviewing your application'
    },
    { 
      key: 'guarantee_company_pass', 
      label: 'Guarantee Company Passed', 
      icon: <CheckCircleOutlined />,
      description: 'Guarantee company approved your application'
    },
    { 
      key: 'moving_date_set', 
      label: 'Moving Date Set', 
      icon: <CalendarOutlined />,
      description: 'Moving date has been scheduled'
    },
    { 
      key: 'contract_started', 
      label: 'Contract Started', 
      icon: <KeyOutlined />,
      description: 'Contract has been initiated'
    },
    { 
      key: 'completed', 
      label: 'Completed', 
      icon: <CheckCircleOutlined />,
      description: 'Application process completed successfully'
    }
  ];

  const currentStageIndex = stages.findIndex(s => s.key === trackingStage);
  const isCompleted = trackingStage === 'completed';
  const isRejected = application.status === 'rejected';

  // Calculate progress percentage
  const progressPercentage = ((currentStageIndex + 1) / stages.length) * 100;

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'completed':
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

  return (
    <Card
      title={
        <div>
          <Space>
            <HomeOutlined />
            <Text strong>{apartment?.title || 'Apartment Application'}</Text>
            <Tag color={getStatusColor(application.status)}>
              {application.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
            </Tag>
          </Space>
        </div>
      }
      style={{ marginBottom: 16 }}
    >
      {/* Progress Bar */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text strong>Application Progress</Text>
          <Text type="secondary">{Math.round(progressPercentage)}% Complete</Text>
        </div>
        <Progress 
          percent={progressPercentage} 
          status={isRejected ? 'exception' : isCompleted ? 'success' : 'active'}
          strokeColor={isRejected ? '#ff4d4f' : isCompleted ? '#52c41a' : '#1890ff'}
        />
      </div>

      {/* Timeline */}
      <Timeline
        mode="left"
        items={stages.map((stage, index) => {
          const isActive = index <= currentStageIndex;
          const isCurrent = index === currentStageIndex;
          const isPast = index < currentStageIndex;
          
          let color = '#d9d9d9'; // Gray for pending
          let icon = stage.icon;
          
          if (isRejected && isCurrent) {
            color = '#ff4d4f'; // Red for rejected
            icon = <CloseCircleOutlined />;
          } else if (isCompleted && isActive) {
            color = '#52c41a'; // Green for completed
            icon = <CheckCircleOutlined />;
          } else if (isCurrent) {
            color = '#1890ff'; // Blue for current
            icon = <ClockCircleOutlined />;
          } else if (isPast) {
            color = '#52c41a'; // Green for past
            icon = <CheckCircleOutlined />;
          }

          return {
            color,
            dot: icon,
            children: (
              <div>
                <div style={{ marginBottom: 4 }}>
                  <Text 
                    strong={isCurrent} 
                    style={{ 
                      color: isActive ? (isCurrent ? '#1890ff' : '#52c41a') : '#8c8c8c',
                      fontSize: '14px'
                    }}
                  >
                    {stage.label}
                  </Text>
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  {stage.description}
                </Text>
                {isCurrent && !isRejected && (
                  <div style={{ marginTop: 4 }}>
                    <Tag color="blue" icon={<ClockCircleOutlined />}>
                      Current Stage
                    </Tag>
                  </div>
                )}
                {isRejected && isCurrent && (
                  <div style={{ marginTop: 4 }}>
                    <Tag color="red" icon={<ExclamationCircleOutlined />}>
                      Application Rejected
                    </Tag>
                  </div>
                )}
              </div>
            )
          };
        })}
      />

      {/* Additional Information */}
      {showDetails && (
        <>
          <Divider />
          
          {/* Important Dates */}
          {(application.movingDate || application.contractStartDate) && (
            <div style={{ marginBottom: 16 }}>
              <Title level={5}>Important Dates</Title>
              <Row gutter={16}>
                {application.movingDate && (
                  <Col span={12}>
                    <Space>
                      <CalendarOutlined />
                      <Text strong>Moving Date: </Text>
                      <Text>{dayjs(application.movingDate).format('MMMM DD, YYYY')}</Text>
                    </Space>
                  </Col>
                )}
                {application.contractStartDate && (
                  <Col span={12}>
                    <Space>
                      <KeyOutlined />
                      <Text strong>Contract Start: </Text>
                      <Text>{dayjs(application.contractStartDate).format('MMMM DD, YYYY')}</Text>
                    </Space>
                  </Col>
                )}
              </Row>
            </div>
          )}

          {/* Management Company Status */}
          {application.managementCompanyStatus && (
            <div style={{ marginBottom: 16 }}>
              <Title level={5}>Management Company Status</Title>
              <Tag color={
                application.managementCompanyStatus === 'passed' ? 'green' :
                application.managementCompanyStatus === 'rejected' ? 'red' :
                application.managementCompanyStatus === 'under_examination' ? 'blue' : 'orange'
              }>
                {application.managementCompanyStatus?.replace('_', ' ').toUpperCase()}
              </Tag>
              {application.managementCompanyPassedAt && (
                <Text type="secondary" style={{ marginLeft: 8, fontSize: '12px' }}>
                  Passed on {dayjs(application.managementCompanyPassedAt).format('MMM DD, YYYY')}
                </Text>
              )}
            </div>
          )}

          {/* Guarantee Company Status */}
          {application.guaranteeCompanyStatus && (
            <div style={{ marginBottom: 16 }}>
              <Title level={5}>Guarantee Company Status</Title>
              <Tag color={
                application.guaranteeCompanyStatus === 'passed' ? 'green' :
                application.guaranteeCompanyStatus === 'rejected' ? 'red' :
                application.guaranteeCompanyStatus === 'under_examination' ? 'blue' : 'orange'
              }>
                {application.guaranteeCompanyStatus?.replace('_', ' ').toUpperCase()}
              </Tag>
              {application.guaranteeCompanyPassedAt && (
                <Text type="secondary" style={{ marginLeft: 8, fontSize: '12px' }}>
                  Passed on {dayjs(application.guaranteeCompanyPassedAt).format('MMM DD, YYYY')}
                </Text>
              )}
            </div>
          )}

          {/* Utility Companies */}
          {isCompleted && application.utilityCompanies && (
            <div style={{ marginBottom: 16 }}>
              <Title level={5}>Utility Companies</Title>
              <Row gutter={16}>
                {application.utilityCompanies.gas && (
                  <Col span={8}>
                    <Card size="small" title="Gas">
                      <Text>{application.utilityCompanies.gas.companyName}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {application.utilityCompanies.gas.contactPhone}
                      </Text>
                    </Card>
                  </Col>
                )}
                {application.utilityCompanies.water && (
                  <Col span={8}>
                    <Card size="small" title="Water">
                      <Text>{application.utilityCompanies.water.companyName}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {application.utilityCompanies.water.contactPhone}
                      </Text>
                    </Card>
                  </Col>
                )}
                {application.utilityCompanies.electricity && (
                  <Col span={8}>
                    <Card size="small" title="Electricity">
                      <Text>{application.utilityCompanies.electricity.companyName}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {application.utilityCompanies.electricity.contactPhone}
                      </Text>
                    </Card>
                  </Col>
                )}
              </Row>
            </div>
          )}

          {/* Agreement Documents */}
          {isCompleted && application.agreementDocuments && (
            <div>
              <Title level={5}>Agreement Documents</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                {application.agreementDocuments.contract && (
                  <Button 
                    icon={<DownloadOutlined />} 
                    onClick={() => window.open(application.agreementDocuments.contract)}
                    block
                  >
                    Download Contract
                  </Button>
                )}
                {application.agreementDocuments.gasAgreement && (
                  <Button 
                    icon={<DownloadOutlined />} 
                    onClick={() => window.open(application.agreementDocuments.gasAgreement)}
                    block
                  >
                    Download Gas Agreement
                  </Button>
                )}
                {application.agreementDocuments.waterAgreement && (
                  <Button 
                    icon={<DownloadOutlined />} 
                    onClick={() => window.open(application.agreementDocuments.waterAgreement)}
                    block
                  >
                    Download Water Agreement
                  </Button>
                )}
                {application.agreementDocuments.electricityAgreement && (
                  <Button 
                    icon={<DownloadOutlined />} 
                    onClick={() => window.open(application.agreementDocuments.electricityAgreement)}
                    block
                  >
                    Download Electricity Agreement
                  </Button>
                )}
              </Space>
            </div>
          )}

          {/* Review Notes */}
          {application.reviewNotes && (
            <div style={{ marginTop: 16 }}>
              <Title level={5}>Review Notes</Title>
              <Text>{application.reviewNotes}</Text>
            </div>
          )}
        </>
      )}
    </Card>
  );
};

export default ApplicationTracking;



