import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Layout,
  Typography,
  Card,
  Descriptions,
  Button,
  Space,
  Divider,
  Tag,
  Alert,
  Spin,
  Row,
  Col,
  Statistic,
  Timeline,
  Badge,
  message
} from 'antd';
import {
  UserOutlined,
  HomeOutlined,
  BankOutlined,
  PhoneOutlined,
  MailOutlined,
  CalendarOutlined,
  DollarOutlined,
  FileTextOutlined,
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import applicationService, { getApplicationById } from '../services/applicationService';
import apartmentService from '../services/apartmentService';

const { Title, Text, Paragraph } = Typography;
const { Content } = Layout;

interface ApplicationData {
  id: string;
  customerName: string;
  customerEmail: string;
  apartmentTitle: string;
  apartmentLocation: string;
  applicationDate: string;
  status: string;
  rentAmount: number;
  moveInDate: string;
  documents: any;
  assignedAgent: string;
  propertyRequestId: string;
  customerId: string;
  personalInfo?: {
    desiredMoveInDate: string;
    firstName: string;
    lastName: string;
    japaneseName: string;
    dateOfBirth: string;
    age: number;
    maritalStatus: string;
    phone: string;
    email: string;
    currentAddress: string;
    currentHomeType: string;
    currentRent: number;
    howLongAtCurrentAddress: string;
    yearsInJapan: number;
    reasonForMoving: string;
    insuranceType: string;
    otherInsuranceType?: string;
  };
  employmentInfo?: {
    occupation: string;
    companyName: string;
    companyPhone: string;
    companyAddress: string;
    industryCategory: string;
    otherIndustryCategory?: string;
    department: string;
    monthlySalary: number;
    yearlySalary: number;
    yearsAtCompany: number;
  };
  emergencyContactJapan?: {
    name: string;
    japaneseName: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
  emergencyContactHomeCountry?: {
    name: string;
    japaneseName: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
}

const CompanyApplicationView: React.FC = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const navigate = useNavigate();
  
  const [application, setApplication] = useState<ApplicationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [apartmentDetails, setApartmentDetails] = useState<any>(null);

  useEffect(() => {
    if (applicationId) {
      loadApplicationDetails();
    }
  }, [applicationId]);

  const loadApplicationDetails = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 Loading application details for ID:', applicationId);
      
      // Check if applicationId exists
      if (!applicationId) {
        console.error('❌ No application ID provided');
        message.error('Application ID is required');
        navigate('/admin/apartments-inquiries');
        return;
      }
      
      // First, try to fetch the specific application by ID
      try {
        const result = await getApplicationById(applicationId as string);
        console.log('🔍 Single application API result:', result);
        
        if (result.success && result.data) {
          console.log('🔍 Found application from API:', result.data);
          setApplication(result.data);
          
          // Load apartment details if we have apartment ID
          if (result.data.id && result.data.id.includes('_')) {
            const apartmentId = result.data.id.split('_')[0];
            console.log('🔍 Loading apartment details for ID:', apartmentId);
            const apartmentResponse = await apartmentService.getApartmentById(apartmentId);
            if (apartmentResponse.success) {
              setApartmentDetails(apartmentResponse.data);
            }
          }
          return;
        } else {
          console.log('❌ No application found with ID:', applicationId);
        }
      } catch (apiError) {
        console.error('Error fetching single application from API:', apiError);
      }
      
      // Fallback: try to fetch from all applications list
      try {
        const result = await applicationService.getApplyApartments();
        console.log('🔍 All applications API result:', result);
        
        if (result.success && result.data) {
          // Find the specific application by ID
          const matchingApplication = result.data.find((app: any) => app.id === applicationId);
          console.log('🔍 Looking for application with ID:', applicationId);
          console.log('🔍 Available applications:', result.data.map((app: any) => ({ id: app.id, customerName: app.customerName })));
          
          if (matchingApplication) {
            console.log('🔍 Found matching application from API:', matchingApplication);
            setApplication(matchingApplication);
            
            // Load apartment details if we have apartment ID
            if (matchingApplication.id && matchingApplication.id.includes('_')) {
              const apartmentId = matchingApplication.id.split('_')[0];
              console.log('🔍 Loading apartment details for ID:', apartmentId);
              const apartmentResponse = await apartmentService.getApartmentById(apartmentId);
              if (apartmentResponse.success) {
                setApartmentDetails(apartmentResponse.data);
              }
            }
            return;
          } else {
            console.log('❌ No matching application found in API data');
          }
        }
      } catch (apiError) {
        console.error('Error fetching from API:', apiError);
      }
      
      // If we reach here, the application was not found
      message.error('Application data not found. Please check the application ID.');
      navigate('/admin/apartments-inquiries');
    } catch (error) {
      console.error('Error loading application details:', error);
      message.error('Failed to load application details');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveApplication = () => {
    message.success('Application approved and sent to apartment owner');
    // Here you would typically send the data to the apartment owner
    // For now, we'll just show a success message
  };

  const handleRejectApplication = () => {
    message.warning('Application rejected');
    // Here you would typically notify the customer
  };

  const handleContactCustomer = () => {
    if (application?.personalInfo?.phone) {
      message.info(`Calling customer: ${application.personalInfo.phone}`);
    }
  };

  const handleSendToOwner = () => {
    message.success('Application data sent to apartment owner');
    // Here you would typically send the complete application data to the apartment owner
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', paddingTop: 64 }}>
        <Content style={{ padding: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  if (!application) {
    return (
      <Layout style={{ minHeight: '100vh', paddingTop: 64 }}>
        <Content style={{ padding: '24px' }}>
          <Alert
            message="Application Not Found"
            description="The requested application could not be found."
            type="error"
            showIcon
          />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', paddingTop: 64 }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/admin/apartments-inquiries')}
              style={{ marginBottom: 16 }}
            >
              Back to Dashboard
            </Button>
            
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Title level={3} style={{ margin: 0 }}>
                    Customer Application Review
                  </Title>
                  <Text type="secondary">
                    Application for: {application.apartmentTitle || 'Unknown Apartment'}
                  </Text>
                  {!application.personalInfo && (
                    <Alert
                      message="⚠️ Data Loading"
                      description="Customer details are being loaded. If you see 'Not provided' for many fields, the data may still be processing or there might be an issue with the application submission."
                      type="warning"
                      showIcon
                      style={{ marginTop: 8 }}
                    />
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Badge 
                    status={application.status === 'approved' ? 'success' : 'processing'} 
                    text={application.status?.toUpperCase() || 'PENDING'}
                  />
                  <br />
                  <Text type="secondary">
                    Applied: {new Date(application.applicationDate).toLocaleDateString()}
                  </Text>
                </div>
              </div>
            </Card>
          </div>

          {/* Application Summary */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Rent Amount"
                  value={application.rentAmount}
                  prefix="¥"
                  suffix="/month"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Move-in Date"
                  value={new Date(application.moveInDate).toLocaleDateString()}
                  prefix={<CalendarOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Customer Age"
                  value={application.personalInfo?.age || 0}
                  suffix="years"
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Years in Japan"
                  value={application.personalInfo?.yearsInJapan || 0}
                  suffix="years"
                />
              </Card>
            </Col>
          </Row>

          {/* Customer Information */}
          <Card title="📝 Customer Information" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2}>
                             <Descriptions.Item label="Full Name" span={2}>
                 <Text strong>
                   {application.customerName || 
                     (application.personalInfo?.firstName && application.personalInfo?.lastName ? 
                       `${application.personalInfo.firstName} ${application.personalInfo.lastName}` : 
                       'Not provided')}
                 </Text>
               </Descriptions.Item>
              <Descriptions.Item label="Japanese Name">
                {application.personalInfo?.japaneseName || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Date of Birth">
                {application.personalInfo?.dateOfBirth || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Age">
                {application.personalInfo?.age || 0} years
              </Descriptions.Item>
              <Descriptions.Item label="Marital Status">
                {application.personalInfo?.maritalStatus || 'Not provided'}
              </Descriptions.Item>
                             <Descriptions.Item label="Email" span={2}>
                 <MailOutlined /> {application.customerEmail || application.personalInfo?.email || 'Not provided'}
               </Descriptions.Item>
               <Descriptions.Item label="Phone Number" span={2}>
                 <PhoneOutlined /> {application.personalInfo?.phone || 'Not provided'}
               </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Current Address */}
          <Card title="🏠 Current Address Information" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="Current Address" span={2}>
                {application.personalInfo?.currentAddress || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Home Type">
                {application.personalInfo?.currentHomeType || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Current Rent">
                ¥{application.personalInfo?.currentRent?.toLocaleString() || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Years at Current Address">
                {application.personalInfo?.howLongAtCurrentAddress || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Years in Japan">
                {application.personalInfo?.yearsInJapan || 0} years
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Employment Information */}
          <Card title="💼 Employment Information" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="Occupation" span={2}>
                {application.employmentInfo?.occupation || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Company Name" span={2}>
                {application.employmentInfo?.companyName || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Company Phone">
                {application.employmentInfo?.companyPhone || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Department">
                {application.employmentInfo?.department || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Company Address" span={2}>
                {application.employmentInfo?.companyAddress || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Industry Category">
                {application.employmentInfo?.industryCategory || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Years at Company">
                {application.employmentInfo?.yearsAtCompany || 0} years
              </Descriptions.Item>
              <Descriptions.Item label="Monthly Salary">
                ¥{application.employmentInfo?.monthlySalary?.toLocaleString() || 0}
              </Descriptions.Item>
              <Descriptions.Item label="Yearly Salary">
                ¥{application.employmentInfo?.yearlySalary?.toLocaleString() || 0}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Emergency Contacts */}
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col span={12}>
              <Card title="🚨 Emergency Contact in Japan">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Name">
                    {application.emergencyContactJapan?.name || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Japanese Name">
                    {application.emergencyContactJapan?.japaneseName || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Gender">
                    {application.emergencyContactJapan?.gender || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Date of Birth">
                    {application.emergencyContactJapan?.dateOfBirth || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {application.emergencyContactJapan?.address || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Relationship">
                    {application.emergencyContactJapan?.relationship || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    {application.emergencyContactJapan?.phone || 'Not provided'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="🌍 Emergency Contact in Home Country">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Name">
                    {application.emergencyContactHomeCountry?.name || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Japanese Name">
                    {application.emergencyContactHomeCountry?.japaneseName || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Gender">
                    {application.emergencyContactHomeCountry?.gender || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Date of Birth">
                    {application.emergencyContactHomeCountry?.dateOfBirth || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {application.emergencyContactHomeCountry?.address || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Relationship">
                    {application.emergencyContactHomeCountry?.relationship || 'Not provided'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    {application.emergencyContactHomeCountry?.phone || 'Not provided'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          </Row>

          {/* Additional Information */}
          <Card title="📋 Additional Information" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="Reason for Moving" span={2}>
                {application.personalInfo?.reasonForMoving || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Insurance Type">
                {application.personalInfo?.insuranceType || 'Not provided'}
              </Descriptions.Item>
              <Descriptions.Item label="Other Insurance Type">
                {application.personalInfo?.otherInsuranceType || 'Not provided'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Documents Status */}
          <Card title="📄 Required Documents Status" style={{ marginBottom: 16 }}>
            <Row gutter={[16, 16]}>
              <Col span={4}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                    <div>Resident Card</div>
                    <Tag color="green">Uploaded</Tag>
                  </div>
                </Card>
              </Col>
              <Col span={4}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                    <div>Passport</div>
                    <Tag color="green">Uploaded</Tag>
                  </div>
                </Card>
              </Col>
              <Col span={4}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <BankOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                    <div>Bank Book</div>
                    <Tag color="green">Uploaded</Tag>
                  </div>
                </Card>
              </Col>
              <Col span={4}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                    <div>Salary Sheets</div>
                    <Tag color="green">Uploaded</Tag>
                  </div>
                </Card>
              </Col>
              <Col span={4}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                    <div>School ID</div>
                    <Tag color="blue">Not Required</Tag>
                  </div>
                </Card>
              </Col>
            </Row>
          </Card>



           {/* Action Buttons */}
           <Card title="Actions">
             <Space size="large">
               <Button 
                 type="primary" 
                 icon={<CheckCircleOutlined />}
                 onClick={handleApproveApplication}
               >
                 Approve Application
               </Button>
               <Button 
                 danger
                 icon={<ExclamationCircleOutlined />}
                 onClick={handleRejectApplication}
               >
                 Reject Application
               </Button>
               <Button 
                 icon={<PhoneOutlined />}
                 onClick={handleContactCustomer}
               >
                 Contact Customer
               </Button>
               <Button 
                 type="primary"
                 icon={<MailOutlined />}
                 onClick={handleSendToOwner}
               >
                 Send to Apartment Owner
               </Button>
             </Space>
           </Card>
        </div>
      </Content>
    </Layout>
  );
};

export default CompanyApplicationView; 