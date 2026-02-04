import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Table, 
  Tag, 
  Space, 
  Avatar, 
  Rate, 
  Input, 
  Select, 
  message,
  Spin,
  Empty,
  Badge,
  Tooltip,
  Popconfirm,
  Modal,
  Form,
  InputNumber,
  Switch
} from 'antd';
import { 
  ShoppingOutlined, 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  MoreOutlined,
  StarOutlined,
  DollarOutlined,
  StockOutlined,
  UserOutlined,
  FilterOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { furnitureService, furnitureAdminService, Furniture } from '../services/furnitureService';
import { normalizeImageUrl } from '../utils/imageUrl';

const { Title, Text } = Typography;
const { Option } = Select;
const { Search } = Input;

const AdminFurnitureManagement: React.FC = () => {
  const { t } = useTranslation();
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingFurniture, setEditingFurniture] = useState<Furniture | null>(null);
  const [editForm] = Form.useForm();

  useEffect(() => {
    loadFurniture();
  }, []);

  const loadFurniture = async () => {
    try {
      setLoading(true);
      const response = await furnitureService.getAllFurniture();
      if (response.success && response.furniture) {
        setFurniture(response.furniture);
      }
    } catch (error) {
      console.error('Error loading furniture:', error);
      message.error('Failed to load furniture');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: Furniture) => {
    setEditingFurniture(record);
    editForm.setFieldsValue({
      name: record.name,
      description: record.description,
      price: record.price,
      category: record.category,
      brand: record.brand,
      stock: record.stock,
      status: record.status,
      isFeatured: record.isFeatured,
      isBestSeller: record.isBestSeller,
      isNewProduct: record.isNewProduct
    });
    setEditModalVisible(true);
  };

  const handleUpdate = async (values: any) => {
    if (!editingFurniture) return;
    
    try {
      const response = await furnitureService.updateFurniture(editingFurniture._id, values);
      if (response.success) {
        message.success('Furniture updated successfully');
        setEditModalVisible(false);
        editForm.resetFields();
        loadFurniture();
      }
    } catch (error) {
      console.error('Error updating furniture:', error);
      message.error('Failed to update furniture');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      console.log('🗑️ Attempting to delete furniture with ID:', id);
      
      // Check if user is authenticated
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('You must be logged in to delete furniture');
        return;
      }
      
      console.log('🗑️ User is authenticated, proceeding with delete');
      
      // Use regular furniture service instead of admin service
      const response = await furnitureService.deleteFurniture(id);
      console.log('🗑️ Delete response:', response);
      
      if (response && response.success) {
        message.success('Furniture deleted successfully');
        loadFurniture();
      } else if (response && response.message) {
        message.error(response.message);
      } else {
        message.error('Failed to delete furniture - no response from server');
      }
    } catch (error: any) {
      console.error('🗑️ Error deleting furniture:', error);
      
      // Handle specific error types
      if (error.response) {
        const status = error.response.status;
        const errorMessage = error.response.data?.message || error.response.data?.error;
        
        if (status === 401) {
          message.error('You are not authorized to delete furniture. Please check your admin permissions.');
        } else if (status === 403) {
          message.error('You do not have permission to delete furniture');
        } else if (status === 404) {
          message.error('Furniture item not found');
        } else if (status === 500) {
          message.error('Server error occurred while deleting furniture');
        } else {
          message.error(`Delete failed: ${errorMessage || 'Unknown error'}`);
        }
      } else if (error.request) {
        message.error('Unable to connect to server. Please check your internet connection.');
      } else {
        message.error('An unexpected error occurred while deleting furniture');
      }
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      const response = await furnitureService.updateFurniture(id, { status: newStatus });
      if (response.success) {
        message.success(`Furniture ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
        loadFurniture();
      }
    } catch (error) {
      console.error('Error updating furniture status:', error);
      message.error('Failed to update furniture status');
    }
  };

  const filteredFurniture = furniture.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.brand?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    const matchesStatus = !selectedStatus || item.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const columns = [
    {
      title: 'Product',
      key: 'product',
      render: (_: any, record: Furniture) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar 
            src={normalizeImageUrl(record.thumbnail)} 
            size={48}
            style={{ marginRight: '12px' }}
          />
          <div>
            <Text strong style={{ fontSize: '14px' }}>{record.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.category} • {record.brand || 'No brand'}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <Text strong style={{ color: '#52c41a', fontSize: '16px' }}>
          ¥{price.toLocaleString()}
        </Text>
      ),
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number) => (
        <Badge 
          count={stock} 
          style={{ 
            backgroundColor: stock > 10 ? '#52c41a' : stock > 0 ? '#faad14' : '#ff4d4f' 
          }} 
        />
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusConfig = {
          active: { color: 'green', text: 'Active' },
          inactive: { color: 'red', text: 'Inactive' },
          out_of_stock: { color: 'orange', text: 'Out of Stock' },
          discontinued: { color: 'gray', text: 'Discontinued' }
        };
        const config = statusConfig[status as keyof typeof statusConfig] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: 'Features',
      key: 'features',
      render: (_: any, record: Furniture) => (
        <Space wrap>
          {record.isFeatured && <Tag color="gold">Featured</Tag>}
          {record.isBestSeller && <Tag color="red">Best Seller</Tag>}
          {record.isNewProduct && <Tag color="green">New</Tag>}
        </Space>
      ),
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number, record: Furniture) => (
        <Space>
          <Rate disabled value={rating} style={{ fontSize: '14px' }} />
          <Text type="secondary">({record.reviewCount})</Text>
        </Space>
      ),
    },
    {
      title: 'Vendor',
      key: 'vendor',
      render: (_: any, record: Furniture) => (
        <div>
          <Text strong>{record.vendor.companyName}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.vendor.email}
          </Text>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Furniture) => (
        <Space>
          <Tooltip title="View Details">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => window.open(`/furniture/${record._id}`, '_blank')}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title={record.status === 'active' ? 'Deactivate' : 'Activate'}>
            <Button 
              type="text" 
              icon={record.status === 'active' ? <StockOutlined /> : <StockOutlined />}
              onClick={() => handleToggleStatus(record._id, record.status)}
              style={{ 
                color: record.status === 'active' ? '#ff4d4f' : '#52c41a' 
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Furniture"
            description="Are you sure you want to delete this furniture item?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <Button 
                type="text" 
                icon={<DeleteOutlined />} 
                danger
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ 
        maxWidth: '1400px', 
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <Title level={2} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShoppingOutlined style={{ color: '#fa8c16' }} />
            Furniture Management
          </Title>
          <Text type="secondary">
            Manage all furniture listings across the platform
          </Text>
        </div>

        {/* Filters and Search */}
        <Card style={{ marginBottom: '24px' }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={12} md={8}>
              <Search
                placeholder="Search furniture..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%' }}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="Category"
                value={selectedCategory}
                onChange={setSelectedCategory}
                style={{ width: '100%' }}
                allowClear
              >
                <Option value="sofa">Sofa</Option>
                <Option value="chair">Chair</Option>
                <Option value="table">Table</Option>
                <Option value="bed">Bed</Option>
                <Option value="storage">Storage</Option>
                <Option value="lighting">Lighting</Option>
                <Option value="decor">Decor</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="Status"
                value={selectedStatus}
                onChange={setSelectedStatus}
                style={{ width: '100%' }}
                allowClear
              >
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
                <Option value="out_of_stock">Out of Stock</Option>
                <Option value="discontinued">Discontinued</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={loadFurniture}
                style={{ width: '100%' }}
              >
                Refresh
              </Button>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => window.open('/furniture-vendor/dashboard', '_blank')}
                style={{ width: '100%' }}
              >
                Add Furniture
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Statistics */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={6}>
            <Card>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
                  {furniture.length}
                </Title>
                <Text type="secondary">Total Furniture</Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ margin: 0, color: '#52c41a' }}>
                  {furniture.filter(f => f.status === 'active').length}
                </Title>
                <Text type="secondary">Active</Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ margin: 0, color: '#faad14' }}>
                  {furniture.filter(f => f.stock < 10).length}
                </Title>
                <Text type="secondary">Low Stock</Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ margin: 0, color: '#fa8c16' }}>
                  {furniture.filter(f => f.isFeatured).length}
                </Title>
                <Text type="secondary">Featured</Text>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Furniture Table */}
        <Card>
          <Table
            columns={columns}
            dataSource={filteredFurniture}
            rowKey="_id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `${range[0]}-${range[1]} of ${total} furniture items`
            }}
            scroll={{ x: 1200 }}
          />
        </Card>

        {/* Edit Modal */}
        <Modal
          title="Edit Furniture"
          open={editModalVisible}
          onCancel={() => {
            setEditModalVisible(false);
            editForm.resetFields();
          }}
          onOk={() => editForm.submit()}
          width={600}
        >
          <Form
            form={editForm}
            layout="vertical"
            onFinish={handleUpdate}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="name"
                  label="Product Name"
                  rules={[{ required: true, message: 'Please enter product name' }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="price"
                  label="Price (¥)"
                  rules={[{ required: true, message: 'Please enter price' }]}
                >
                  <InputNumber min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="description"
              label="Description"
              rules={[{ required: true, message: 'Please enter description' }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="category"
                  label="Category"
                  rules={[{ required: true, message: 'Please select category' }]}
                >
                  <Select>
                    <Option value="sofa">Sofa</Option>
                    <Option value="chair">Chair</Option>
                    <Option value="table">Table</Option>
                    <Option value="bed">Bed</Option>
                    <Option value="storage">Storage</Option>
                    <Option value="lighting">Lighting</Option>
                    <Option value="decor">Decor</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="brand" label="Brand">
                  <Input />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="stock"
                  label="Stock"
                  rules={[{ required: true, message: 'Please enter stock' }]}
                >
                  <InputNumber min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="status"
                  label="Status"
                  rules={[{ required: true, message: 'Please select status' }]}
                >
                  <Select>
                    <Option value="active">Active</Option>
                    <Option value="inactive">Inactive</Option>
                    <Option value="out_of_stock">Out of Stock</Option>
                    <Option value="discontinued">Discontinued</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="isFeatured" label="Featured" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="isBestSeller" label="Best Seller" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      </div>
    </div>
  );
};

export default AdminFurnitureManagement;


