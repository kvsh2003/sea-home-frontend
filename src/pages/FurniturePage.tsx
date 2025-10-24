import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Tabs, 
  Rate, 
  Tag, 
  Space,
  Avatar,
  Divider,
  message,
  Spin,
  Select,
  Input,
  Slider,
  Empty,
  Badge,
  Pagination
} from 'antd';
import { 
  ShoppingCartOutlined, 
  HeartOutlined, 
  StarFilled,
  UserOutlined,
  MessageOutlined,
  SearchOutlined,
  FilterOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { furnitureService, Furniture, FURNITURE_CATEGORIES } from '../services/furnitureService';
import { useCart } from '../contexts/CartContext';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Search } = Input;

const FurniturePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12,
    total: 0
  });

  const { addItem, toggleCart, getTotalItems } = useCart();

  // Load furniture data
  useEffect(() => {
    loadFurniture();
  }, [activeTab, selectedCategory, sortBy, sortOrder, pagination.current, pagination.pageSize]);

  // Listen for new furniture added
  useEffect(() => {
    const handleNewFurniture = (event: MessageEvent) => {
      if (event.data.type === 'NEW_FURNITURE_ADDED') {
        message.success(t('furniturePage.newFurnitureAdded'));
        loadFurniture();
      }
    };

    // Check for new furniture in localStorage on page focus
    const handleFocus = () => {
      const newFurniture = localStorage.getItem('newFurniture');
      if (newFurniture) {
        localStorage.removeItem('newFurniture');
        message.success(t('furniturePage.newFurnitureDetected'));
        loadFurniture();
      }
    };

    window.addEventListener('message', handleNewFurniture);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('message', handleNewFurniture);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const loadFurniture = async () => {
    try {
      setLoading(true);
      
      const filters: any = {
        page: pagination.current,
        limit: pagination.pageSize,
        sort: sortBy,
        order: sortOrder
      };

      // Apply tab filters
      if (activeTab === 'new') filters.isNewProduct = true;
      if (activeTab === 'featured') filters.isFeatured = true;
      if (activeTab === 'bestseller') filters.isBestSeller = true;

      // Apply other filters
      if (selectedCategory) filters.category = selectedCategory;
      if (searchQuery) filters.search = searchQuery;
      if (priceRange[0] > 0) filters.minPrice = priceRange[0];
      if (priceRange[1] < 100000) filters.maxPrice = priceRange[1];

      const response = await furnitureService.getAllFurniture(filters);
      setFurniture(response.furniture);
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total
      }));
    } catch (error: any) {
      message.error(t('furniturePage.loadError'));
      console.error('Error loading furniture:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setPagination(prev => ({ ...prev, current: 1 }));
    // Trigger search after setting state
    setTimeout(loadFurniture, 100);
  };

  const handleAddToCart = (product: Furniture) => {
    addItem({
      _id: product._id,
      name: product.name,
      price: product.price,
      thumbnail: product.thumbnail,
      vendor: {
        companyName: product.vendor?.companyName || 'Unknown Vendor',
        email: product.vendor?.email || ''
      }
    });
    message.success(t('furniturePage.addedToCart', { name: product.name }));
  };

  const handleAddToWishlist = (product: Furniture) => {
    message.success(t('furniturePage.addedToWishlist', { name: product.name }));
  };

  const tabItems = [
    {
      key: 'all',
      label: 'All Furniture',
      children: null
    },
    {
      key: 'new',
      label: (
        <Badge count="NEW" size="small" offset={[10, 0]}>
          New Arrivals
        </Badge>
      ),
      children: null
    },
    {
      key: 'featured',
      label: (
        <Badge count="⭐" size="small" offset={[10, 0]}>
          Featured
        </Badge>
      ),
      children: null
    },
    {
      key: 'bestseller',
      label: (
        <Badge count="🔥" size="small" offset={[10, 0]}>
          Best Sellers
        </Badge>
      ),
      children: null
    }
  ];

  return (
    <div style={{ backgroundColor: '#fafafa' }}>
             {/* Hero Section */}
       <div style={{
         background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
         padding: '80px 0',
         textAlign: 'center',
         position: 'relative'
       }}>
         {/* Cart Button - Top Right Corner */}
         <div style={{
           position: 'absolute',
           top: '20px',
           right: '20px',
           zIndex: 10
         }}>
           <Button
             type="primary"
             size="large"
             icon={<ShoppingCartOutlined />}
             onClick={toggleCart}
             style={{
               background: 'rgba(255, 255, 255, 0.2)',
               border: '2px solid white',
               borderRadius: '8px',
               color: 'white',
               backdropFilter: 'blur(10px)',
               boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
             }}
           >
             Cart ({getTotalItems()})
           </Button>
         </div>
         
         <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
           <Title level={1} style={{ color: 'white', fontSize: '48px', marginBottom: '16px' }}>
             Premium Furniture Collection
           </Title>
           <Paragraph style={{ 
             color: 'rgba(255, 255, 255, 0.9)', 
             fontSize: '20px',
             maxWidth: '600px',
             margin: '0 auto 32px auto'
           }}>
             Discover high-quality furniture pieces perfect for Japanese apartments and modern living spaces.
           </Paragraph>
           
           <div style={{ maxWidth: '500px', margin: '0 auto' }}>
             <Search
               placeholder="Search for furniture..."
               allowClear
               enterButton={<SearchOutlined />}
               size="large"
               onSearch={handleSearch}
               style={{ borderRadius: '8px' }}
             />
           </div>
         </div>
       </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        
                 {/* Filters Section */}
         <Card style={{ marginBottom: '24px' }}>
           <Row gutter={[16, 16]} align="middle" justify="space-between">
             <Col xs={24} sm={16}>
               <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={8} md={6}>
              <Text strong>Category:</Text>
              <Select
                placeholder="All Categories"
                style={{ width: '100%', marginTop: '8px' }}
                allowClear
                value={selectedCategory || undefined}
                onChange={(value) => {
                  setSelectedCategory(value || '');
                  setPagination(prev => ({ ...prev, current: 1 }));
                }}
              >
                {FURNITURE_CATEGORIES.map(cat => (
                  <Option key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </Option>
                ))}
              </Select>
            </Col>
            
            <Col xs={24} sm={8} md={6}>
              <Text strong>Sort By:</Text>
              <Select
                value={sortBy}
                style={{ width: '100%', marginTop: '8px' }}
                onChange={(value) => setSortBy(value)}
              >
                <Option value="createdAt">Newest</Option>
                <Option value="price">Price</Option>
                <Option value="rating">Rating</Option>
                <Option value="sales">Popularity</Option>
                <Option value="name">Name</Option>
              </Select>
            </Col>
            
            <Col xs={24} sm={8} md={6}>
              <Text strong>Order:</Text>
              <Select
                value={sortOrder}
                style={{ width: '100%', marginTop: '8px' }}
                onChange={(value) => setSortOrder(value)}
              >
                <Option value="desc">High to Low</Option>
                <Option value="asc">Low to High</Option>
              </Select>
            </Col>
            
                         <Col xs={24} md={6}>
               <Text strong>Price Range: ¥{priceRange[0].toLocaleString()} - ¥{priceRange[1].toLocaleString()}</Text>
               <Slider
                 range
                 min={0}
                 max={100000}
                 step={1000}
                 value={priceRange}
                 onChange={(value) => setPriceRange(value as [number, number])}
                 onAfterChange={() => {
                   setPagination(prev => ({ ...prev, current: 1 }));
                   loadFurniture();
                 }}
                 style={{ marginTop: '8px' }}
               />
             </Col>
               </Row>
             </Col>
             
             <Col xs={24} sm={8}>
               <Button
                 type="primary"
                 icon={<ShoppingCartOutlined />}
                 onClick={toggleCart}
                 size="large"
                 style={{
                   background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                   border: 'none',
                   borderRadius: '8px',
                   width: '100%'
                 }}
               >
                 Cart ({getTotalItems()})
               </Button>
             </Col>
           </Row>
        </Card>

        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            setPagination(prev => ({ ...prev, current: 1 }));
          }}
          items={tabItems}
          style={{ marginBottom: '24px' }}
        />

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>
              <Text>Loading furniture...</Text>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && furniture.length === 0 && (
          <Empty
            description="No furniture found"
            style={{ padding: '60px 0' }}
          >
            <Button type="primary" onClick={() => {
              setSearchQuery('');
              setSelectedCategory('');
              setPriceRange([0, 100000]);
              setActiveTab('all');
            }}>
              Clear Filters
            </Button>
          </Empty>
        )}

        {/* Furniture Grid */}
        {!loading && furniture.length > 0 && (
          <>
            <Row gutter={[24, 24]}>
              {furniture.map((product) => (
                <Col xs={24} sm={12} md={8} lg={6} key={product._id}>
                  <Card
                    hoverable
                    onClick={() => navigate(`/furniture/${product._id}`)}
                    style={{ 
                      borderRadius: '12px',
                      overflow: 'hidden',
                      height: '100%',
                      cursor: 'pointer'
                    }}
                    cover={
                      <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                        <img
                          alt={product.name}
                          src={product.thumbnail}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                        {/* Status badges */}
                        <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
                                                   {product.isNewProduct && (
                           <Tag color="green" style={{ margin: '0 0 4px 0', display: 'block' }}>
                             NEW
                           </Tag>
                         )}
                          {product.isFeatured && (
                            <Tag color="gold" style={{ margin: '0 0 4px 0', display: 'block' }}>
                              FEATURED
                            </Tag>
                          )}
                          {product.isBestSeller && (
                            <Tag color="red" style={{ margin: 0, display: 'block' }}>
                              BEST SELLER
                            </Tag>
                          )}
                        </div>
                        
                        {/* Price badge */}
                        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                          <Tag color="green">
                            NEW
                          </Tag>
                        </div>
                      </div>
                    }
                    styles={{
              body: {
                padding: '16px'
              }
            }}
                  >
                    <div style={{ marginBottom: '8px' }}>
                      <Tag color="blue" style={{ fontSize: '10px' }}>
                        {product.category.toUpperCase()}
                      </Tag>
                    </div>
                    
                    <Title level={5} style={{ 
                      margin: '0 0 8px 0', 
                      fontSize: '16px',
                      height: '44px',
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {product.name}
                    </Title>
                    
                    <div style={{ marginBottom: '12px' }}>
                      <Space align="center">
                        <Rate disabled value={product.rating} style={{ fontSize: '14px' }} />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          ({product.reviewCount})
                        </Text>
                      </Space>
                    </div>
                    
                    <div style={{ marginBottom: '12px' }}>
                      <Space align="baseline">
                        <Text strong style={{ fontSize: '18px', color: '#ff6b35' }}>
                          ¥{product.price.toLocaleString()}
                        </Text>
                      </Space>
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <Space>
                        <Avatar src={product.vendor?.companyName} size="small" icon={<UserOutlined />} />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {product.vendor?.companyName}
                        </Text>
                      </Space>
                    </div>
                    
                    <Row gutter={8}>
                      <Col span={12}>
                        <Button
                          type="primary"
                          icon={<ShoppingCartOutlined />}
                          size="small"
                          block
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                          style={{ 
                            borderRadius: '6px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none'
                          }}
                        >
                          Add to Cart
                        </Button>
                      </Col>
                      <Col span={6}>
                        <Button
                          icon={<HeartOutlined />}
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToWishlist(product);
                          }}
                          style={{ borderRadius: '6px' }}
                        />
                      </Col>
                      <Col span={6}>
                        <Button
                          icon={<EyeOutlined />}
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/furniture/${product._id}`);
                          }}
                          style={{ borderRadius: '6px' }}
                        />
                      </Col>
                    </Row>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Pagination */}
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <Pagination
                current={pagination.current}
                total={pagination.total}
                pageSize={pagination.pageSize}
                showSizeChanger
                showQuickJumper
                showTotal={(total, range) => 
                  `${range[0]}-${range[1]} of ${total} items`
                }
                onChange={(page, pageSize) => {
                  setPagination(prev => ({
                    ...prev,
                    current: page,
                    pageSize: pageSize || prev.pageSize
                  }));
                }}
              />
            </div>
          </>
        )}

        {/* Call to Action */}
        <div style={{
          textAlign: 'center',
          padding: '60px 0',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          borderRadius: '16px',
          marginTop: '60px'
        }}>
          <Title level={2} style={{ marginBottom: '16px' }}>
            Are you a furniture vendor?
          </Title>
          <Paragraph style={{ 
            fontSize: '18px', 
            marginBottom: '32px',
            maxWidth: '600px',
            margin: '0 auto 32px auto'
          }}>
            Join our platform and reach thousands of customers looking for quality furniture.
          </Paragraph>
          <Space>
            <Link to="/furniture-vendor/register">
              <Button type="primary" size="large" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '8px'
              }}>
                Become a Vendor
              </Button>
            </Link>
            <Link to="/furniture-vendor/login">
              <Button size="large" style={{ borderRadius: '8px' }}>
                Vendor Login
              </Button>
            </Link>
          </Space>
        </div>
      </div>
      
             <Footer />
     </div>
   );
 };

export default FurniturePage;