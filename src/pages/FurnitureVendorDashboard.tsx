import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Layout,
  Typography,
  Row,
  Col,
  Card,
  Statistic,
  Button,
  Table,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Upload,
  message,
  Tabs,
  Avatar,
  Dropdown,
  Menu,
  Badge,
  Progress,
  Alert
} from 'antd';
import {
  PlusOutlined,
  ShoppingOutlined,
  DollarOutlined,
  ProductOutlined,
  StarOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  MoreOutlined,
  LogoutOutlined,
  UserOutlined,
  SettingOutlined,
  StockOutlined,
  RiseOutlined,
  WarningOutlined
} from '@ant-design/icons';
import { useFurnitureVendorAuth } from '../contexts/FurnitureVendorAuthContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  furnitureService, 
  furnitureVendorService as vendorFurnitureService,
  furnitureAdminService,
  FURNITURE_CATEGORIES,
  FURNITURE_MATERIALS,
  FURNITURE_COLORS,
  DIMENSION_UNITS,
  Furniture,
  CreateFurnitureData 
} from '../services/furnitureService';
import { furnitureVendorService } from '../services/furnitureVendorService';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const FurnitureVendorDashboard: React.FC = () => {
  const { vendor, isAuthenticated: isFurnitureVendorAuth, logout: vendorLogout } = useFurnitureVendorAuth();
  const { user, isAuthenticated: isAdminAuth, logout: adminLogout } = useAuth();
  
  // Determine user type and info
  const isAdmin = isAdminAuth && user?.role === 'admin';
  const isVendor = isFurnitureVendorAuth;
  const currentUser = isAdmin ? { name: user?.name, email: user?.email } : { name: vendor?.companyName, email: vendor?.email };

  const [stats, setStats] = useState<any>({});
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingFurniture, setEditingFurniture] = useState<Furniture | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [form] = Form.useForm();

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load stats (only for vendors, not admins accessing the dashboard)
      if (isVendor) {
        const statsResponse = await furnitureVendorService.getStats();
        setStats(statsResponse.stats);
      }

      // Load furniture
      const furnitureResponse = isAdmin 
        ? await furnitureAdminService.getAdminFurniture()
        : await vendorFurnitureService.getVendorFurniture();
      
      setFurniture(furnitureResponse.furniture);
    } catch (error: any) {
      message.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (isAdmin) {
      adminLogout();
    } else {
      vendorLogout();
    }
  };

  const handleAddFurniture = () => {
    setEditingFurniture(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditFurniture = (item: Furniture) => {
    setEditingFurniture(item);
    form.setFieldsValue({
      ...item,
      materialList: item.material,
      colorList: item.color,
      tagList: item.tags,
      featureList: item.features
    });
    setModalVisible(true);
  };

  const handleDeleteFurniture = async (furnitureId: string) => {
    try {
      await vendorFurnitureService.deleteFurniture(furnitureId);
      message.success('Furniture deleted successfully');
      loadDashboardData();
    } catch (error: any) {
      message.error('Failed to delete furniture');
    }
  };

  const handleSubmitFurniture = async (values: any) => {
    try {
      console.log('🪑 Submitting furniture form with values:', values);
      console.log('🪑 Images value type:', typeof values.images);
      console.log('🪑 Images value:', values.images);
      
      // Extract image URLs from uploaded files
      let images: string[] = [];
      
      if (values.images && Array.isArray(values.images)) {
        console.log('🪑 Processing images as array');
        images = values.images.map((img: any) => {
          console.log('🪑 Processing image:', img);
          if (img.response?.files && img.response.files.length > 0) {
            // New upload response format
            return `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${img.response.files[0].path}`;
          } else if (img.response?.url) {
            // Old format
            return img.response.url;
          } else if (img.url) {
            // Existing URL
            return img.url;
          }
          return '';
        }).filter((url: string) => url);
      } else if (values.images && values.images.fileList) {
        console.log('🪑 Processing images as fileList object');
        images = values.images.fileList.map((file: any) => {
          console.log('🪑 Processing file:', file);
          if (file.response?.files && file.response.files.length > 0) {
            return `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${file.response.files[0].path}`;
          } else if (file.response?.url) {
            return file.response.url;
          } else if (file.url) {
            return file.url;
          }
          return '';
        }).filter((url: string) => url);
      } else {
        console.log('🪑 No valid images found in values.images');
      }
      
      // If no images uploaded, use a placeholder
      if (images.length === 0) {
        images = ['https://via.placeholder.com/300x200/667eea/ffffff?text=Furniture+Image'];
        console.log('🪑 Using placeholder image');
      }
      
      const thumbnail = images.length > 0 ? images[0] : ''; // Use first image as thumbnail
      
      // Handle optional fields with default values
      const dimensions = values.dimensions?.length || values.dimensions?.width || values.dimensions?.height ? {
        length: values.dimensions?.length || 0,
        width: values.dimensions?.width || 0,
        height: values.dimensions?.height || 0,
        unit: values.dimensions?.unit || 'cm'
      } : undefined;
      
      const shipping = {
        weight: values.shipping?.weight || 0,
        deliveryTime: values.shipping?.deliveryTime || '3-5 business days',
        cost: values.shipping?.cost || 0
      };
      
      const formData: CreateFurnitureData = {
        ...values,
        material: values.materialList || [],
        color: values.colorList || [],
        tags: values.tagList || [],
        features: values.featureList || [],
        images: images,
        thumbnail: thumbnail,
        weight: values.weight || 0,
        dimensions: dimensions,
        shipping: shipping
      };
      
      console.log('🪑 Processed form data:', formData);
      console.log('🪑 Images array:', images);
      console.log('🪑 Thumbnail:', thumbnail);

      if (editingFurniture) {
        await vendorFurnitureService.updateFurniture(editingFurniture._id, formData);
        message.success('Furniture updated successfully');
      } else {
        console.log('🪑 Creating new furniture...');
        const response = await vendorFurnitureService.createFurniture(formData);
        console.log('🪑 Create furniture response:', response);
        message.success('Furniture created successfully');
        
        // Broadcast new furniture to other pages
        const newFurniture = response.furniture || {
          ...formData,
          _id: response._id || Date.now().toString(),
          vendor: {
            _id: vendor?._id || '',
            companyName: vendor?.companyName || '',
            rating: 0
          },
          rating: 0,
          reviewCount: 0,
          totalSales: 0,
          status: 'active',
                     isNewProduct: true,
          isFeatured: false,
          isBestSeller: false,
          isOnSale: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // Send message to other pages
        window.postMessage({
          type: 'NEW_FURNITURE_ADDED',
          furniture: newFurniture
        }, '*');

        // Also store in localStorage as fallback
        localStorage.setItem('newFurniture', JSON.stringify(newFurniture));
      }

      setModalVisible(false);
      loadDashboardData();
    } catch (error: any) {
      console.error('🪑 Error creating furniture:', error);
      console.error('🪑 Error response:', error.response?.data);
      message.error(error.response?.data?.message || 'Failed to save furniture');
    }
  };

  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        Profile Settings
      </Menu.Item>
      <Menu.Item key="settings" icon={<SettingOutlined />}>
        Account Settings
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  const actionMenu = (record: Furniture) => (
    <Menu>
      <Menu.Item key="view" icon={<EyeOutlined />}>
        View Details
      </Menu.Item>
      <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEditFurniture(record)}>
        Edit
      </Menu.Item>
      <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => handleDeleteFurniture(record._id)}>
        Delete
      </Menu.Item>
    </Menu>
  );

  const columns = [
    {
      title: 'Product',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Furniture) => (
        <Space>
          <Avatar src={record.thumbnail} shape="square" size="large" />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <Text type="secondary">{record.sku}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="blue">{category.charAt(0).toUpperCase() + category.slice(1)}</Tag>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <div style={{ fontWeight: 'bold' }}>¥{price.toLocaleString()}</div>
      ),
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number) => (
        <div>
          <Badge 
            status={stock > 0 ? 'success' : 'error'} 
            text={stock.toString()} 
          />
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: { [key: string]: string } = {
          active: 'green',
          inactive: 'orange',
          out_of_stock: 'red',
          discontinued: 'gray'
        };
        return <Tag color={colors[status]}>{status.replace('_', ' ').toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number, record: Furniture) => (
        <Space>
          <StarOutlined style={{ color: '#faad14' }} />
          <span>{rating.toFixed(1)}</span>
          <Text type="secondary">({record.reviewCount})</Text>
        </Space>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Furniture) => (
        <Dropdown overlay={actionMenu(record)} trigger={['click']}>
          <Button icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Header */}
      <Header style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img 
                src="/logo-image.png" 
                alt="SeaHome Net Logo" 
                style={{ 
                  height: '34px'
                }}
              />
              <span 
                style={{ 
                  fontSize: '1.4rem', 
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  color: 'white',
                  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  lineHeight: 1.2
                }}
              >
                SeaHome Net
              </span>
            </div>
            <div 
              style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: '500',
                letterSpacing: '0.2px',
                marginLeft: '46px'
              }}
            >
              {isAdmin ? 'Admin - Furniture Management' : 'Furniture Vendor Dashboard'}
            </div>
          </div>
        </Link>
        
        <Dropdown overlay={userMenu} placement="bottomRight">
          <Button type="text" style={{ color: 'white', height: '40px' }}>
            <Space>
              <Avatar icon={<UserOutlined />} />
              <span>{currentUser?.name || 'User'}</span>
            </Space>
          </Button>
        </Dropdown>
      </Header>

      <Layout>
        {/* Sidebar */}
        <Sider width={250} style={{ background: '#fff' }}>
          <div style={{ padding: '16px' }}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              block 
              size="large"
              onClick={handleAddFurniture}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                marginBottom: '16px'
              }}
            >
              Add New Furniture
            </Button>
          </div>
          
          <Menu 
            mode="inline" 
            selectedKeys={[activeTab]}
            onClick={({ key }) => setActiveTab(key)}
            style={{ borderRight: 0 }}
          >
            <Menu.Item key="dashboard" icon={<ProductOutlined />}>
              Dashboard
            </Menu.Item>
            <Menu.Item key="furniture" icon={<ShoppingOutlined />}>
              My Furniture
            </Menu.Item>
            <Menu.Item key="analytics" icon={<RiseOutlined />}>
              Analytics
            </Menu.Item>
            <Menu.Item key="settings" icon={<SettingOutlined />}>
              Settings
            </Menu.Item>
          </Menu>
        </Sider>

        {/* Main Content */}
        <Layout style={{ padding: '24px' }}>
          <Content>
            {activeTab === 'dashboard' && (
              <>
                {/* Stats Cards - Only show for vendors */}
                {isVendor && (
                  <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic
                          title="Total Products"
                          value={stats.totalProducts || 0}
                          prefix={<ProductOutlined style={{ color: '#1890ff' }} />}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic
                          title="Active Products"
                          value={stats.activeProducts || 0}
                          prefix={<ShoppingOutlined style={{ color: '#52c41a' }} />}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic
                          title="Total Sales"
                          value={stats.totalSales || 0}
                          prefix={<DollarOutlined style={{ color: '#faad14' }} />}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Card>
                        <Statistic
                          title="Average Rating"
                          value={stats.avgRating || 0}
                          precision={1}
                          prefix={<StarOutlined style={{ color: '#eb2f96' }} />}
                        />
                      </Card>
                    </Col>
                  </Row>
                )}

                {/* Alert for low stock items */}
                {stats.lowStockProducts > 0 && (
                  <Alert
                    message={`You have ${stats.lowStockProducts} products with low stock!`}
                    type="warning"
                    showIcon
                    icon={<WarningOutlined />}
                    style={{ marginBottom: '24px' }}
                  />
                )}

                {/* Recent Furniture Table */}
                <Card title="Recent Furniture" extra={
                  <Button onClick={() => setActiveTab('furniture')}>View All</Button>
                }>
                  <Table
                    columns={columns}
                    dataSource={furniture.slice(0, 5)}
                    rowKey="_id"
                    pagination={false}
                    loading={loading}
                  />
                </Card>
              </>
            )}

            {activeTab === 'furniture' && (
              <Card title="All Furniture" extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFurniture}>
                  Add New
                </Button>
              }>
                <Table
                  columns={columns}
                  dataSource={furniture}
                  rowKey="_id"
                  loading={loading}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                  }}
                />
              </Card>
            )}

            {activeTab === 'analytics' && (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title="Analytics Dashboard">
                    <Text>Analytics features coming soon...</Text>
                  </Card>
                </Col>
              </Row>
            )}

            {activeTab === 'settings' && (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title="Account Settings">
                    <Text>Settings panel coming soon...</Text>
                  </Card>
                </Col>
              </Row>
            )}
          </Content>
        </Layout>
      </Layout>

      {/* Add/Edit Furniture Modal */}
      <Modal
        title={editingFurniture ? 'Edit Furniture' : 'Add New Furniture'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
        style={{ top: 20 }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmitFurniture}
          scrollToFirstError
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Product Name"
                rules={[{ required: true, message: 'Please enter product name' }]}
              >
                <Input placeholder="Enter product name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: 'Please select category' }]}
              >
                <Select placeholder="Select category">
                  {FURNITURE_CATEGORIES.map(cat => (
                    <Option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <TextArea rows={3} placeholder="Enter product description" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="Price (¥)"
                rules={[{ required: true, message: 'Please enter price' }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  placeholder="0"
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="brand" label="Brand">
                <Input placeholder="Enter brand name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="stock"
                label="Stock Quantity"
                rules={[{ required: true, message: 'Please enter stock quantity' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sku" label="SKU">
                <Input placeholder="Enter SKU code" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="materialList"
                label="Materials"
                rules={[{ required: true, message: 'Please select materials' }]}
              >
                <Select mode="multiple" placeholder="Select materials">
                  {FURNITURE_MATERIALS.map(material => (
                    <Option key={material} value={material}>{material}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="colorList"
                label="Colors"
                rules={[{ required: true, message: 'Please select colors' }]}
              >
                <Select mode="multiple" placeholder="Select colors">
                  {FURNITURE_COLORS.map(color => (
                    <Option key={color} value={color}>{color}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

                     {/* Dimensions */}
           <Row gutter={16}>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'length']}
                 label="Length (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'width']}
                 label="Width (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'height']}
                 label="Height (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'unit']}
                 label="Unit (Optional)"
               >
                 <Select placeholder="Unit">
                   {DIMENSION_UNITS.map(unit => (
                     <Option key={unit.value} value={unit.value}>{unit.label}</Option>
                   ))}
                 </Select>
               </Form.Item>
             </Col>
           </Row>

          {/* Warranty */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name={['warranty', 'duration']}
                label="Warranty Duration (months)"
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="12" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name={['shipping', 'deliveryTime']}
                label="Delivery Time"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="3-5 business days" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name={['warranty', 'terms']}
            label="Warranty Terms"
            rules={[{ required: true, message: 'Please enter warranty terms' }]}
          >
            <TextArea rows={2} placeholder="Enter warranty terms" />
          </Form.Item>

                     <Row gutter={16}>
             <Col span={8}>
               <Form.Item
                 name="weight"
                 label="Weight (kg) (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={8}>
               <Form.Item
                 name={['shipping', 'weight']}
                 label="Shipping Weight (kg) (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={8}>
               <Form.Item
                 name={['shipping', 'cost']}
                 label="Shipping Cost (¥) (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
           </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="tagList" label="Tags">
                <Select mode="tags" placeholder="Add tags" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="featureList" label="Features">
                <Select mode="tags" placeholder="Add features" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="images"
            label="Product Images (Optional)"
            valuePropName="fileList"
            getValueFromEvent={(e) => {
              if (Array.isArray(e)) {
                return e;
              }
              return e?.fileList;
            }}
          >
            <Upload
              listType="picture-card"
              multiple
              action={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/furniture/upload-images`}
              headers={{
                Authorization: `Bearer ${localStorage.getItem('furnitureVendorToken') || localStorage.getItem('token')}`
              }}
              beforeUpload={(file) => {
                const isImage = file.type.startsWith('image/');
                if (!isImage) {
                  message.error('You can only upload image files!');
                  return false;
                }
                const isLt5M = file.size / 1024 / 1024 < 5;
                if (!isLt5M) {
                  message.error('Image must be smaller than 5MB!');
                  return false;
                }
                return true;
              }}
              onChange={(info) => {
                console.log('🪑 Upload onChange info:', info);
                if (info.file.status === 'done') {
                  message.success(`${info.file.name} uploaded successfully`);
                } else if (info.file.status === 'error') {
                  message.error(`${info.file.name} upload failed`);
                }
              }}
            >
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>Upload</div>
              </div>
            </Upload>
          </Form.Item>

          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editingFurniture ? 'Update' : 'Create'} Furniture
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Layout>
  );
};

export default FurnitureVendorDashboard;
