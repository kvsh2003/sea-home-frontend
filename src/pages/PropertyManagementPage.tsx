import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  Layout, 
  Row, 
  Col, 
  Card, 
  Typography, 
  Button, 
  Space, 
  Table, 
  Tag, 
  Image,
  message,
  Input,
  Select,
  Spin,
  Empty,
  Badge,
  Tooltip,
  Modal,
  Descriptions,
  Popconfirm
} from 'antd';
import { 
  HomeOutlined, 
  ReloadOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  CheckOutlined
} from '@ant-design/icons';
import Header from '../components/Header';
import apartmentService from '../services/apartmentService';
import { normalizeImageUrl } from '../utils/imageUrl';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;
const { Content } = Layout;
const { Search } = Input;
const { Option } = Select;

interface Property {
  _id: string;
  title: string;
  description: string;
  rent: number;
  deposit: number;
  keyMoney: number;
  maintenanceFee: number;
  area: number;
  layout: string;
  bedrooms: number;
  furnished: boolean;
  visaFriendly: boolean;
  petFriendly: boolean;
  noGuarantor: boolean;
  isFeatured: boolean;
  location: string;
  propertyAddress: string;
  images: string[];
  company: {
    _id: string;
    name: string;
    email: string;
  } | string;
  status: 'active' | 'rejected' | 'applied' | 'sold';
  createdAt: string;
  updatedAt: string;
}

const PropertyManagementPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Helper function to get translation with fallback
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    if (!result || result === key) return fallback;
    return result;
  };

  // Fetch all properties
  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔍 PropertyManagementPage: Fetching properties from API...');
      const response = await apartmentService.getAllApartmentsForAdmin();
      console.log('📊 PropertyManagementPage: API Response:', {
        success: response.success,
        dataLength: response.data?.length || 0,
        hasData: !!response.data
      });
      
      if (response.success && response.data) {
        console.log(`✅ PropertyManagementPage: Setting ${response.data.length} properties`);
        setProperties(response.data);
        setFilteredProperties(response.data);
      } else {
        console.warn('⚠️ PropertyManagementPage: Response missing success or data', response);
        setProperties([]);
        setFilteredProperties([]);
      }
    } catch (error: any) {
      console.error('❌ PropertyManagementPage: Error fetching properties:', error);
      message.error(translate('adminDashboard.failedToLoadProperties', 'Failed to load properties. Please try again.'));
      setProperties([]);
      setFilteredProperties([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter properties based on search and status
  useEffect(() => {
    let filtered = [...properties];

    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(prop => 
        prop.title?.toLowerCase().includes(searchLower) ||
        prop.description?.toLowerCase().includes(searchLower) ||
        prop.location?.toLowerCase().includes(searchLower) ||
        prop.propertyAddress?.toLowerCase().includes(searchLower) ||
        prop.layout?.toLowerCase().includes(searchLower)
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(prop => prop.status === statusFilter);
    }

    setFilteredProperties(filtered);
  }, [properties, searchTerm, statusFilter]);

  // Update property status
  const handleStatusChange = async (propertyId: string, newStatus: string) => {
    try {
      setUpdatingStatus(propertyId);
      await apartmentService.updateApartment(propertyId, { status: newStatus as 'active' | 'rejected' | 'applied' | 'sold' });
      message.success(translate('adminDashboard.statusUpdated', 'Property status updated successfully'));
      
      // Update the property in the list
      setProperties(prevProperties => 
        prevProperties.map(prop => 
          prop._id === propertyId ? { ...prop, status: newStatus as 'active' | 'rejected' | 'applied' | 'sold' } : prop
        )
      );
    } catch (error: any) {
      console.error('Error updating property status:', error);
      message.error(translate('adminDashboard.statusUpdateFailed', 'Failed to update property status. Please try again.'));
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleDeleteProperty = async (property: Property) => {
    try {
      setDeletingId(property._id);
      await apartmentService.deleteApartment(property._id);
      message.success(translate('adminDashboard.propertyDeleted', 'Property deleted successfully'));

      // Remove from lists immediately
      setProperties((prev) => prev.filter((p) => p._id !== property._id));
      setFilteredProperties((prev) => prev.filter((p) => p._id !== property._id));

      // Close modal if viewing the same property
      if (selectedProperty?._id === property._id) {
        setModalVisible(false);
        setSelectedProperty(null);
      }
    } catch (error: any) {
      console.error('Error deleting property:', error);
      message.error(translate('adminDashboard.deletePropertyFailed', 'Failed to delete property. Please try again.'));
    } finally {
      setDeletingId(null);
    }
  };

  // Table columns
  const columns = [
    {
      title: translate('adminDashboard.propertyImage', 'Image'),
      dataIndex: 'images',
      key: 'images',
      width: 100,
      render: (images: string[]) => (
        images && images.length > 0 ? (
          <Image
            src={normalizeImageUrl(images[0])}
            alt="Property"
            width={80}
            height={60}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            preview={false}
          />
        ) : (
          <div style={{ 
            width: 80, 
            height: 60, 
            background: '#f0f0f0', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            borderRadius: 4
          }}>
            <HomeOutlined style={{ fontSize: 24, color: '#999' }} />
          </div>
        )
      )
    },
    {
      title: translate('adminDashboard.propertyTitle', 'Title'),
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (text: string) => <Text strong>{text || translate('adminDashboard.untitledProperty', 'Untitled Property')}</Text>
    },
    {
      title: translate('adminDashboard.propertyLocation', 'Location'),
      dataIndex: 'location',
      key: 'location',
      ellipsis: true,
      render: (text: string) => text || translate('adminDashboard.locationTbd', 'Location TBD')
    },
    {
      title: translate('adminDashboard.propertyLayout', 'Layout'),
      dataIndex: 'layout',
      key: 'layout',
      width: 100
    },
    {
      title: translate('adminDashboard.propertyRent', 'Rent'),
      dataIndex: 'rent',
      key: 'rent',
      width: 120,
      render: (rent: number) => `¥${rent?.toLocaleString() || '0'}`
    },
    {
      title: translate('adminDashboard.propertyStatus', 'Status'),
      dataIndex: 'status',
      key: 'status',
      width: 180,
      render: (status: string, record: Property) => {
        const statusConfig: { [key: string]: { color: string; text: string } } = {
          active: { color: 'green', text: translate('adminDashboard.statusActive', 'ACTIVE') },
          rejected: { color: 'red', text: translate('adminDashboard.statusRejected', 'REJECTED') },
          applied: { color: 'orange', text: translate('adminDashboard.statusApplied', 'APPLIED') },
          sold: { color: 'default', text: translate('adminDashboard.statusSold', 'SOLD') }
        };
        const config = statusConfig[status] || { color: 'default', text: status.toUpperCase() };
        
        return (
          <Select
            value={status}
            onChange={(value) => handleStatusChange(record._id, value)}
            loading={updatingStatus === record._id}
            style={{ width: 150 }}
            size="small"
            suffixIcon={updatingStatus === record._id ? undefined : <EditOutlined style={{ fontSize: 12 }} />}
          >
            <Option value="active">
              <Tag color="green">{translate('adminDashboard.statusActive', 'ACTIVE')}</Tag>
            </Option>
            <Option value="applied">
              <Tag color="orange">{translate('adminDashboard.statusApplied', 'APPLIED')}</Tag>
            </Option>
            <Option value="rejected">
              <Tag color="red">{translate('adminDashboard.statusRejected', 'REJECTED')}</Tag>
            </Option>
            <Option value="sold">
              <Tag color="default">{translate('adminDashboard.statusSold', 'SOLD')}</Tag>
            </Option>
          </Select>
        );
      }
    },
    {
      title: translate('adminDashboard.propertyCompany', 'Company'),
      dataIndex: 'company',
      key: 'company',
      ellipsis: true,
      render: (company: any) => {
        if (typeof company === 'object' && company?.name) {
          return company.name;
        }
        return typeof company === 'string' ? company : translate('adminDashboard.unknownCompany', 'Unknown');
      }
    },
    {
      title: translate('adminDashboard.actions', 'Actions'),
      key: 'actions',
      width: 150,
      render: (_: any, record: Property) => (
        <Space>
          <Tooltip title={translate('adminDashboard.viewDetails', 'View Details')}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedProperty(record);
                setModalVisible(true);
              }}
            />
          </Tooltip>
          <Tooltip title={translate('adminDashboard.viewProperty', 'View Property')}>
            <Button
              type="text"
              icon={<HomeOutlined />}
              onClick={() => navigate(`/property/${record._id}`)}
            />
          </Tooltip>
          <Popconfirm
            title={translate('adminDashboard.confirmDeleteTitle', 'Delete this property?')}
            description={translate('adminDashboard.confirmDeleteDesc', 'This will remove the property from the website.')}
            okText={translate('adminDashboard.delete', 'Delete')}
            cancelText={translate('adminDashboard.cancel', 'Cancel')}
            okButtonProps={{ danger: true, loading: deletingId === record._id }}
            onConfirm={() => handleDeleteProperty(record)}
          >
            <Tooltip title={translate('adminDashboard.deleteProperty', 'Delete Property')}>
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                loading={deletingId === record._id}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header />
      <Content style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
        {/* Header */}
        <Card style={{ marginBottom: 24 }}>
          <Row justify="space-between" align="middle">
            <Col>
              <Space>
                <Button
                  icon={<ArrowLeftOutlined />}
                  onClick={() => navigate('/admin')}
                  style={{ marginRight: 16 }}
                >
                  {translate('adminDashboard.backToDashboard', 'Back to Dashboard')}
                </Button>
                <Title level={2} style={{ margin: 0 }}>
                  {translate('adminDashboard.propertyManagement', 'Property Management')}
                </Title>
              </Space>
            </Col>
            <Col>
              <Button
                icon={<ReloadOutlined />}
                onClick={fetchProperties}
                loading={loading}
              >
                {translate('adminDashboard.refresh', 'Refresh')}
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Filters */}
        <Card style={{ marginBottom: 24 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={12}>
              <Search
                placeholder={translate('adminDashboard.searchProperties', 'Search properties by title, location, or layout...')}
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onSearch={(value) => setSearchTerm(value)}
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder={translate('adminDashboard.filterByStatus', 'Filter by Status')}
                style={{ width: '100%' }}
                size="large"
                value={statusFilter}
                onChange={setStatusFilter}
              >
                <Option value="all">{translate('adminDashboard.allStatuses', 'All Statuses')}</Option>
                <Option value="active">{translate('adminDashboard.statusActive', 'ACTIVE')}</Option>
                <Option value="applied">{translate('adminDashboard.statusApplied', 'APPLIED')}</Option>
                <Option value="rejected">{translate('adminDashboard.statusRejected', 'REJECTED')}</Option>
                <Option value="sold">{translate('adminDashboard.statusSold', 'SOLD')}</Option>
              </Select>
            </Col>
            <Col xs={24} sm={24} md={6}>
              <Text type="secondary">
                {translate('adminDashboard.totalProperties', 'Total Properties')}: <Text strong>{filteredProperties.length}</Text>
              </Text>
            </Col>
          </Row>
        </Card>

        {/* Properties Table */}
        <Card>
          <Spin spinning={loading}>
            {filteredProperties.length > 0 ? (
              <Table
                columns={columns}
                dataSource={filteredProperties}
                rowKey="_id"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `${translate('adminDashboard.showing', 'Showing')} ${total} ${translate('adminDashboard.properties', 'properties')}`
                }}
                scroll={{ x: 1200 }}
              />
            ) : (
              <Empty
                description={translate('adminDashboard.noProperties', 'No properties found')}
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Spin>
        </Card>

        {/* Property Details Modal */}
        <Modal
          title={translate('adminDashboard.propertyDetails', 'Property Details')}
          open={modalVisible}
          onCancel={() => {
            setModalVisible(false);
            setSelectedProperty(null);
          }}
          footer={[
            <Button key="close" onClick={() => {
              setModalVisible(false);
              setSelectedProperty(null);
            }}>
              {translate('adminDashboard.close', 'Close')}
            </Button>,
            <Button
              key="view"
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => {
                if (selectedProperty) {
                  navigate(`/property/${selectedProperty._id}`);
                }
              }}
            >
              {translate('adminDashboard.viewProperty', 'View Property')}
            </Button>
          ]}
          width={800}
        >
          {selectedProperty && (
            <Descriptions bordered column={1}>
              <Descriptions.Item label={translate('adminDashboard.propertyTitle', 'Title')}>
                {selectedProperty.title}
              </Descriptions.Item>
              <Descriptions.Item label={translate('adminDashboard.propertyDescription', 'Description')}>
                {selectedProperty.description}
              </Descriptions.Item>
              <Descriptions.Item label={translate('adminDashboard.propertyLocation', 'Location')}>
                {selectedProperty.location || selectedProperty.propertyAddress}
              </Descriptions.Item>
              <Descriptions.Item label={translate('adminDashboard.propertyLayout', 'Layout')}>
                {selectedProperty.layout}
              </Descriptions.Item>
              <Descriptions.Item label={translate('adminDashboard.propertyRent', 'Rent')}>
                ¥{selectedProperty.rent?.toLocaleString() || '0'}
              </Descriptions.Item>
              <Descriptions.Item label={translate('adminDashboard.propertyStatus', 'Status')}>
                <Tag color={selectedProperty.status === 'active' ? 'green' : selectedProperty.status === 'rejected' ? 'red' : 'orange'}>
                  {selectedProperty.status.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={translate('adminDashboard.propertyCompany', 'Company')}>
                {typeof selectedProperty.company === 'object' && selectedProperty.company?.name
                  ? selectedProperty.company.name
                  : typeof selectedProperty.company === 'string'
                  ? selectedProperty.company
                  : translate('adminDashboard.unknownCompany', 'Unknown')}
              </Descriptions.Item>
            </Descriptions>
          )}
        </Modal>
      </Content>
    </Layout>
  );
};

export default PropertyManagementPage;
