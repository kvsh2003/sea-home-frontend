import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Menu, 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Button, 
  Table, 
  Tag, 
  Space, 
  Typography, 
  Avatar, 
  Badge, 
  Progress, 
  List, 
  Divider,
  Modal,
  Form,
  Input,
  Select,
  message,
  Tabs,
  Calendar,
  Timeline,
  Alert,
  Spin
} from 'antd';
import { 
  HomeOutlined, 
  UserOutlined, 
  MessageOutlined, 
  DollarOutlined, 
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  BarChartOutlined,
  SettingOutlined,
  BellOutlined,
  CalendarOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import apartmentService from '../services/apartmentService';

const { Sider, Content, Header } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface Property {
  id: string;
  title: string;
  description: string;
  rent: number;
  location: string;
  layout: string;
  size: number;
  status: 'active' | 'rejected';
  images: string[];
  furnished: boolean;
  petFriendly: boolean;
  visaFriendly: boolean;
  noGuarantor: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  company?: {
    _id: string;
    name: string;
    email: string;
  };
}

interface Inquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  message: string;
  status: 'new' | 'contacted' | 'viewing-scheduled' | 'offer-made' | 'closed' | 'lost';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  leadScore: number;
  source: 'website' | 'phone' | 'email' | 'social';
  createdAt: string;
  lastContact: string;
  nextFollowUp: string;
}

interface Analytics {
  totalProperties: number;
  activeProperties: number;
  totalViews: number;
  totalInquiries: number;
  monthlyRevenue: number;
  conversionRate: number;
}

const CompanyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedMenu, setSelectedMenu] = useState('overview');
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalProperties: 0,
    activeProperties: 0,
    totalViews: 0,
    totalInquiries: 0,
    monthlyRevenue: 0,
    conversionRate: 0
  });


  useEffect(() => {
    const loadCompanyData = async () => {
      setLoading(true);
      try {
        const response = await apartmentService.getCompanyProperties();
        console.log('Company properties response:', response);
        
        if (response.success && response.data) {
          const mappedProperties: Property[] = response.data.map((apartment: any) => ({
            id: apartment._id,
            title: apartment.title,
            description: apartment.description,
            rent: apartment.rent,
            location: apartment.location,
            layout: apartment.layout,
            size: apartment.size,
            status: apartment.status,
            images: apartment.images || [],
            furnished: apartment.furnished,
            petFriendly: apartment.petFriendly,
            visaFriendly: apartment.visaFriendly,
            noGuarantor: apartment.noGuarantor,
            isFeatured: apartment.isFeatured,
            createdAt: apartment.createdAt,
            updatedAt: apartment.updatedAt,
            company: apartment.company
          }));
          
          setProperties(mappedProperties);
          
          // Update analytics based on real data
          const activeProperties = mappedProperties.filter(p => p.status === 'active').length;
          setAnalytics({
            totalProperties: mappedProperties.length,
            activeProperties: activeProperties,
            totalViews: 0, // Not available in backend yet
            totalInquiries: 0, // Not available in backend yet
            monthlyRevenue: mappedProperties.reduce((sum, p) => sum + p.rent, 0),
            conversionRate: mappedProperties.length > 0 ? (activeProperties / mappedProperties.length) * 100 : 0
          });
        }
      } catch (error) {
        console.error('Error loading company properties:', error);
        message.error('Failed to load company properties');
      } finally {
        setLoading(false);
      }
    };

    loadCompanyData();
  }, []);



  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'rejected': return 'red';
      default: return 'default';
    }
  };

  const getInquiryStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'blue';
      case 'contacted': return 'orange';
      case 'viewing': return 'purple';
      case 'closed': return 'green';
      default: return 'default';
    }
  };

  const propertyColumns = [
    {
      title: 'Property',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Property) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src={record.images[0] || 'https://via.placeholder.com/60x40'} 
            alt={text} 
            style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 12 }}
          />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.location}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Layout',
      dataIndex: 'layout',
      key: 'layout'
    },
    {
      title: 'Rent',
      dataIndex: 'rent',
      key: 'rent',
      render: (rent: number) => (
        <span>¥{rent.toLocaleString()}</span>
      )
    },
    {
      title: 'Size',
      dataIndex: 'size',
      key: 'size',
      render: (size: number) => (
        <span>{size} sqm</span>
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
      title: 'Features',
      key: 'features',
      render: (text: string, record: Property) => (
        <Space>
          {record.furnished && <Tag color="blue">Furnished</Tag>}
          {record.petFriendly && <Tag color="green">Pet Friendly</Tag>}
          {record.visaFriendly && <Tag color="purple">Visa Friendly</Tag>}
          {record.noGuarantor && <Tag color="orange">No Guarantor</Tag>}
          {record.isFeatured && <Tag color="gold">Featured</Tag>}
        </Space>
      )
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY')
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (text: string, record: Property) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} size="small">
            View
          </Button>
          <Button type="link" icon={<EditOutlined />} size="small">
            Edit
          </Button>
          <Button type="link" icon={<DeleteOutlined />} size="small" danger>
            Delete
          </Button>
        </Space>
      )
    }
  ];

  const inquiryColumns = [
    {
      title: 'Property',
      dataIndex: 'propertyTitle',
      key: 'propertyTitle'
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_: any, record: Inquiry) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{record.customerName}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.customerEmail}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.customerPhone}</div>
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getInquiryStatusColor(status)}>
          {status.replace('-', ' ').charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      )
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={
          priority === 'urgent' ? 'red' : 
          priority === 'high' ? 'orange' : 
          priority === 'medium' ? 'blue' : 'green'
        }>
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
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
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY')
    }
  ];

  const menuItems = [
    {
      key: 'overview',
      icon: <HomeOutlined />,
      label: 'Overview'
    },
    {
      key: 'properties',
      icon: <FileTextOutlined />,
      label: 'Properties'
    },
    {
      key: 'inquiries',
      icon: <MessageOutlined />,
      label: 'Inquiries'
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings'
    }
  ];

  const renderOverview = () => (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Properties"
              value={analytics.totalProperties}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Properties"
              value={analytics.activeProperties}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Views"
              value={analytics.totalViews}
              prefix={<EyeOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Inquiries"
              value={analytics.totalInquiries}
              prefix={<MessageOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Recent Properties">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin />
              </div>
            ) : properties.length > 0 ? (
              <Table
                dataSource={properties.slice(0, 5)}
                columns={propertyColumns.slice(0, 3)}
                pagination={false}
                size="small"
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Text type="secondary">No properties yet</Text>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Recent Inquiries">
            <Table
              dataSource={inquiries.slice(0, 5)}
              columns={inquiryColumns.slice(0, 3)}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderProperties = () => (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => navigate('/list-property?skipCompany=true')}
        >
          Add Property
        </Button>
      </div>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text type="secondary">Loading properties...</Text>
          </div>
        </div>
      ) : properties.length > 0 ? (
        <Table
          dataSource={properties}
          columns={propertyColumns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} properties`,
          }}
        />
      ) : (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Text type="secondary">No properties found</Text>
          <div style={{ marginTop: 16 }}>
            <Text type="secondary">Add your first property to get started</Text>
          </div>
        </div>
      )}
    </div>
  );

  const renderInquiries = () => (
    <div>
      <Table
        dataSource={inquiries}
        columns={inquiryColumns}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} inquiries`,
        }}
      />
    </div>
  );

  const renderAnalytics = () => (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card title="Revenue Overview">
            <Statistic
              title="Monthly Revenue"
              value={analytics.monthlyRevenue}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
            />
            <Progress percent={analytics.conversionRate} />
            <Text type="secondary">Conversion Rate: {analytics.conversionRate}%</Text>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Performance Metrics">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="Avg. Views per Property"
                  value={analytics.totalProperties > 0 ? Math.round(analytics.totalViews / analytics.totalProperties) : 0}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Avg. Inquiries per Property"
                  value={analytics.totalProperties > 0 ? Math.round(analytics.totalInquiries / analytics.totalProperties) : 0}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderSettings = () => (
    <div>
      <Card title="Company Settings">
        <p>Settings will be implemented here.</p>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (selectedMenu) {
      case 'overview':
        return renderOverview();
      case 'properties':
        return renderProperties();
      case 'inquiries':
        return renderInquiries();
      case 'analytics':
        return renderAnalytics();
      case 'settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={250} theme="light">
        <div style={{ padding: '24px 16px' }}>
          <Title level={4} style={{ marginBottom: 24 }}>Company Dashboard</Title>
          <Menu
            mode="inline"
            selectedKeys={[selectedMenu]}
            items={menuItems}
            onClick={({ key }) => setSelectedMenu(key)}
          />
        </div>
      </Sider>

      <Layout>
        <Header style={{ 
          background: '#fff', 
          padding: '0 24px', 
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Title level={3} style={{ margin: 0 }}>
            {menuItems.find(item => item.key === selectedMenu)?.label}
          </Title>
          <Space>
            <Badge count={inquiries.filter(inq => inq.status === 'new').length}>
              <Button type="text" icon={<BellOutlined />} size="large" />
            </Badge>
            <Avatar size="large" icon={<UserOutlined />} />
          </Space>
        </Header>

        <Content style={{ margin: '24px', padding: 0 }}>
          {renderContent()}
        </Content>
      </Layout>


    </Layout>
  );
};

export default CompanyDashboard; 