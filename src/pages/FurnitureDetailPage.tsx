import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Space, 
  Tag, 
  Rate, 
  Divider, 
  Descriptions, 
  Carousel, 
  Avatar, 
  Badge, 
  Spin, 
  Alert,
  Statistic,
  List,
  Tooltip,
  message
} from 'antd';
import { 
  ShoppingCartOutlined, 
  HeartOutlined, 
  HeartFilled,
  StarOutlined,
  UserOutlined,
  MessageOutlined,
  ShareAltOutlined,
  TruckOutlined,
  SafetyCertificateOutlined,
  LineOutlined,
  HddOutlined,
  TagOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { furnitureService, Furniture } from '../services/furnitureService';
import { useCart } from '../contexts/CartContext';
import CartPanel from '../components/CartPanel';
import { getUploadUrl } from '../config/environment';
import {
  updateSEO,
  addStructuredData,
  generateFurnitureStructuredData,
  generateBreadcrumbStructuredData,
  DEFAULT_OG_IMAGE,
} from '../utils/seo';

const { Title, Text, Paragraph } = Typography;

const FurnitureDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, state, closeCart, toggleCart, getTotalItems } = useCart();
  
  const [furniture, setFurniture] = useState<Furniture | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (id) {
      loadFurniture();
    }
  }, [id]);

  useEffect(() => {
    if (!furniture) return;
    const canonicalPath = `/furniture/${furniture._id || id}`;
    const images = [furniture.thumbnail, ...(furniture.images || [])].filter(Boolean);
    const rawDesc =
      furniture.description ||
      `Shop ${furniture.name} for your apartment in Japan on SeaHome Net.`;
    const description =
      rawDesc.length > 155 ? `${rawDesc.slice(0, 152).trim()}...` : rawDesc;

    updateSEO({
      title: `${furniture.name} | Furniture in Japan | SeaHome Net`,
      description,
      image: images[0] || DEFAULT_OG_IMAGE,
      canonicalPath,
      keywords: [furniture.name, furniture.category, 'Japan furniture', 'SeaHome Net']
        .filter(Boolean)
        .join(', '),
    });

    addStructuredData(
      generateFurnitureStructuredData({
        name: furniture.name,
        description,
        price: furniture.price,
        currency: 'JPY',
        images: images.length > 0 ? images : [DEFAULT_OG_IMAGE],
        url: canonicalPath,
        brand: furniture.vendor?.companyName || 'SeaHome Net',
        rating: furniture.rating,
        reviewCount: furniture.reviewCount,
        inStock: furniture.status !== 'out_of_stock',
      }),
      'detail'
    );

    addStructuredData(
      generateBreadcrumbStructuredData([
        { name: 'Home', path: '/' },
        { name: 'Furniture', path: '/furniture' },
        { name: furniture.name, path: canonicalPath },
      ]),
      'breadcrumbs'
    );
  }, [furniture, id]);

  // Helper function to normalize image URLs
  const normalizeImageUrl = (url: string): string => {
    if (!url) return url;
    // If URL is already a full URL and not localhost, return as is
    if (url.startsWith('https://')) return url;
    // If URL is localhost and we're in production, replace with production URL
    if (url.startsWith('https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net') && window.location.hostname !== 'localhost') {
      return url.replace('https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net', getUploadUrl());
    }
    // If URL is a relative path, prepend upload URL
    if (url.startsWith('/uploads/')) {
      return `${getUploadUrl()}${url}`;
    }
    // If URL is http:// (not localhost), convert to https:// in production
    if (url.startsWith('http://') && window.location.hostname !== 'localhost') {
      return url.replace('http://', 'https://');
    }
    return url;
  };

  const loadFurniture = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await furnitureService.getFurnitureById(id!);
      
      if (response.success && response.furniture) {
        // Normalize image URLs
        const furnitureData = {
          ...response.furniture,
          thumbnail: normalizeImageUrl(response.furniture.thumbnail || ''),
          images: (response.furniture.images || []).map((img: string) => normalizeImageUrl(img))
        };
        setFurniture(furnitureData);
      } else {
        setError(response.message || 'Furniture not found');
      }
    } catch (error: any) {
      console.error('Error loading furniture:', error);
      setError(error.response?.data?.message || 'Failed to load furniture');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (furniture) {
      console.log('🛒 Adding to cart:', furniture.name);
      // Calculate price with 10% tax
      const priceWithTax = Math.round(furniture.price * 1.10);
      addItem({
        _id: furniture._id,
        name: furniture.name,
        price: priceWithTax,
        thumbnail: furniture.thumbnail,
        vendor: {
          companyName: furniture.vendor.companyName,
          email: furniture.vendor.email || 'no-email@example.com'
        }
      });
      // Show success message
      message.success(`${furniture.name} added to cart!`);
      // Open cart to show the added item
      setTimeout(() => {
        console.log('🛒 Opening cart panel');
        toggleCart();
      }, 500);
    }
  };

  const handleToggleFavorite = () => {
    setIsFavorited(!isFavorited);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: furniture?.name,
        text: furniture?.description,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !furniture) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Alert
          message="Furniture Not Found"
          description={error || "The furniture item you're looking for doesn't exist."}
          type="error"
          showIcon
          action={
            <Button type="primary" onClick={() => navigate('/furniture')}>
              Back to Furniture
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <React.Fragment>
      <div style={{ 
        minHeight: '100vh', 
        background: '#f8f9fa',
        paddingTop: '20px'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '0 16px' 
        }}>
          {/* Breadcrumb */}
          <div style={{ marginBottom: '24px' }}>
            <Button 
              type="link" 
              onClick={() => navigate('/furniture')}
              style={{ padding: 0 }}
            >
              ← Back to Furniture
            </Button>
          </div>

          <Row gutter={[32, 32]}>
            {/* Left Column - Images */}
            <Col xs={24} lg={12}>
              <Card style={{ borderRadius: '12px', overflow: 'hidden' }}>
                {furniture.images && furniture.images.length > 0 ? (
                  <Carousel
                    autoplay
                    dots={{ className: 'custom-dots' }}
                    beforeChange={(from, to) => setCurrentImageIndex(to)}
                  >
                    {furniture.images.map((image, index) => (
                      <div key={index}>
                        <img
                          src={image}
                          alt={`${furniture.name} ${index + 1}`}
                          style={{
                            width: '100%',
                            height: '400px',
                            objectFit: 'cover'
                          }}
                          onError={(e) => {
                            // If image fails to load, show placeholder
                            const target = e.currentTarget;
                            if (!target.src.includes('placeholder')) {
                              target.src = '/no-image.svg';
                            }
                          }}
                        />
                      </div>
                    ))}
                  </Carousel>
                ) : (
                  <div style={{ 
                    height: '400px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    background: '#f0f0f0'
                  }}>
                    <Text type="secondary">No images available</Text>
                  </div>
                )}
                
                {/* Image indicators */}
                {furniture.images && furniture.images.length > 1 && (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    gap: '8px', 
                    marginTop: '16px' 
                  }}>
                    {furniture.images.map((_, index) => (
                      <div
                        key={index}
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: index === currentImageIndex ? '#1890ff' : '#d9d9d9',
                          cursor: 'pointer'
                        }}
                        onClick={() => setCurrentImageIndex(index)}
                      />
                    ))}
                  </div>
                )}
              </Card>
            </Col>

            {/* Right Column - Details */}
            <Col xs={24} lg={12}>
              <div style={{ paddingLeft: '16px' }}>
                {/* Status badges */}
                <div style={{ marginBottom: '16px' }}>
                  <Space wrap>
                    {furniture.isNewProduct && (
                      <Tag color="green">NEW</Tag>
                    )}
                    {furniture.isFeatured && (
                      <Tag color="gold">FEATURED</Tag>
                    )}
                    {furniture.isBestSeller && (
                      <Tag color="red">BEST SELLER</Tag>
                    )}
                    {furniture.isOnSale && (
                      <Tag color="orange">ON SALE</Tag>
                    )}
                    {furniture.status === 'out_of_stock' && (
                      <Tag color="red">OUT OF STOCK</Tag>
                    )}
                  </Space>
                </div>

                {/* Title and rating */}
                <Title level={1} style={{ marginBottom: '8px', fontSize: '30px' }}>
                  {furniture.name}
                </Title>
                
                <div style={{ marginBottom: '16px' }}>
                  <Space>
                    <Rate disabled value={furniture.rating} />
                    <Text type="secondary">
                      ({furniture.reviewCount} reviews)
                    </Text>
                  </Space>
                </div>

                {/* Price */}
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <Text type="secondary" style={{ fontSize: '14px' }}>
                      Price (excluding tax): ¥{furniture.price.toLocaleString()}
                    </Text>
                  </div>
                  <Title level={3} style={{ color: '#1890ff', margin: 0 }}>
                    ¥{Math.round(furniture.price * 1.10).toLocaleString()}
                  </Title>
                  <Text type="secondary" style={{ fontSize: '14px', display: 'block', marginTop: '4px' }}>
                    (Tax included: 10%)
                  </Text>
                  {furniture.isOnSale && furniture.saleEndDate && (
                    <Text type="secondary" style={{ display: 'block', marginTop: '4px' }}>
                      Sale ends: {new Date(furniture.saleEndDate).toLocaleDateString()}
                    </Text>
                  )}
                </div>

                {/* Description */}
                <Paragraph style={{ 
                  fontSize: '16px', 
                  lineHeight: '1.6',
                  marginBottom: '24px'
                }}>
                  {furniture.description}
                </Paragraph>

                {/* Action buttons */}
                <Space size="large" style={{ marginBottom: '32px' }}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ShoppingCartOutlined />}
                    onClick={handleAddToCart}
                    disabled={furniture.status === 'out_of_stock' || furniture.stock === 0}
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      borderRadius: '8px',
                      height: '48px',
                      padding: '0 32px',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    Add to Cart
                  </Button>
                  
                  <Button
                    size="large"
                    icon={isFavorited ? <HeartFilled /> : <HeartOutlined />}
                    onClick={handleToggleFavorite}
                    style={{
                      color: isFavorited ? '#ff4d4f' : '#666',
                      borderColor: isFavorited ? '#ff4d4f' : '#d9d9d9'
                    }}
                  >
                    {isFavorited ? 'Favorited' : 'Add to Favorites'}
                  </Button>
                  
                  <Button
                    size="large"
                    icon={<ShareAltOutlined />}
                    onClick={handleShare}
                  >
                    Share
                  </Button>
                </Space>

                {/* Stock status */}
                <Alert
                  message={furniture.stock > 0 ? 
                    `In Stock (${furniture.stock} available)` : 
                    'Out of Stock'
                  }
                  type={furniture.stock > 0 ? 'success' : 'error'}
                  showIcon
                  style={{ marginBottom: '24px' }}
                />
              </div>
            </Col>
          </Row>

          {/* Detailed Information */}
          <Row gutter={[32, 32]} style={{ marginTop: '48px' }}>
            <Col xs={24} lg={16}>
              <Card title="Product Details" style={{ borderRadius: '12px' }}>
                <Descriptions column={2} bordered>
                  <Descriptions.Item label="Category">
                    <Tag color="blue">{furniture.category}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Brand">
                    {furniture.brand || 'N/A'}
                  </Descriptions.Item>
                  <Descriptions.Item label="SKU">
                    {furniture.sku || 'N/A'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Materials">
                    <Space wrap>
                      {furniture.material.map((mat, index) => (
                        <Tag key={index}>{mat}</Tag>
                      ))}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="Colors">
                    <Space wrap>
                      {furniture.color.map((col, index) => (
                        <Tag key={index} color="purple">{col}</Tag>
                      ))}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="Weight">
                    {furniture.weight ? `${furniture.weight} kg` : 'N/A'}
                  </Descriptions.Item>
                </Descriptions>

                {/* Dimensions */}
                {furniture.dimensions && (
                  <div style={{ marginTop: '24px' }}>
                    <Title level={4}>Dimensions</Title>
                    <Row gutter={16}>
                      <Col span={8}>
                        <Statistic
                          title="Length"
                          value={furniture.dimensions.length}
                          suffix={furniture.dimensions.unit}
                          prefix={<LineOutlined />}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Width"
                          value={furniture.dimensions.width}
                          suffix={furniture.dimensions.unit}
                          prefix={<LineOutlined />}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Height"
                          value={furniture.dimensions.height}
                          suffix={furniture.dimensions.unit}
                          prefix={<LineOutlined />}
                        />
                      </Col>
                    </Row>
                  </div>
                )}

                {/* Features */}
                {furniture.features && furniture.features.length > 0 && (
                  <div style={{ marginTop: '24px' }}>
                    <Title level={4}>Features</Title>
                    <List
                      dataSource={furniture.features}
                      renderItem={(feature) => (
                        <List.Item>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          {feature}
                        </List.Item>
                      )}
                    />
                  </div>
                )}

                {/* Tags */}
                {furniture.tags && furniture.tags.length > 0 && (
                  <div style={{ marginTop: '24px' }}>
                    <Title level={4}>Tags</Title>
                    <Space wrap>
                      {furniture.tags.map((tag, index) => (
                        <Tag key={index} icon={<TagOutlined />}>{tag}</Tag>
                      ))}
                    </Space>
                  </div>
                )}
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              {/* Vendor Information */}
              <Card title="Vendor Information" style={{ borderRadius: '12px', marginBottom: '24px' }}>
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar size={48} icon={<UserOutlined />} />
                    <div style={{ marginLeft: '12px' }}>
                      <Text strong>{furniture.vendor.companyName}</Text>
                      <br />
                      <Rate disabled value={furniture.vendor.rating} />
                    </div>
                  </div>
                  
                  <Button 
                    type="primary" 
                    icon={<MessageOutlined />}
                    block
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none'
                    }}
                  >
                    Contact Vendor
                  </Button>
                </Space>
              </Card>

              {/* Warranty */}
              <Card title="Warranty" style={{ borderRadius: '12px', marginBottom: '24px' }}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <SafetyCertificateOutlined style={{ fontSize: '24px', color: '#52c41a', marginRight: '12px' }} />
                    <div>
                      <Text strong>{furniture.warranty.duration} months warranty</Text>
                      <br />
                      <Text type="secondary">{furniture.warranty.terms}</Text>
                    </div>
                  </div>
                </Space>
              </Card>

              {/* Shipping */}
              <Card title="Shipping & Delivery" style={{ borderRadius: '12px' }}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <TruckOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '12px' }} />
                    <div>
                      <Text strong>{furniture.shipping.deliveryTime}</Text>
                      <br />
                      <Text type="secondary">
                        {furniture.shipping.freeShipping ? 'Free shipping' : 
                         `Shipping: ¥${furniture.shipping.shippingCost}`}
                      </Text>
                    </div>
                  </div>
                  
                  {furniture.shipping.weight && (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <HddOutlined style={{ fontSize: '16px', color: '#666', marginRight: '8px' }} />
                      <Text>Shipping weight: {furniture.shipping.weight} kg</Text>
                    </div>
                  )}
                </Space>
              </Card>
            </Col>
          </Row>
        </div>
      </div>
      
      <Footer />
      
      {/* Floating Cart Button */}
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 1000,
        }}
      >
        {getTotalItems() > 0 ? (
          <Badge count={getTotalItems()} size="small">
            <Button
              type="primary"
              shape="circle"
              size="large"
              icon={<ShoppingCartOutlined />}
              onClick={() => {
                console.log('🛒 Cart button clicked, current state:', state.isOpen);
                console.log('🛒 Total items:', getTotalItems());
                toggleCart();
              }}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                width: '56px',
                height: '56px',
              }}
            />
          </Badge>
        ) : (
          <Button
            type="primary"
            shape="circle"
            size="large"
            icon={<ShoppingCartOutlined />}
            onClick={() => {
              console.log('🛒 Cart button clicked (no items), current state:', state.isOpen);
              console.log('🛒 Total items:', getTotalItems());
              toggleCart();
            }}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              width: '56px',
              height: '56px',
            }}
          />
        )}
      </div>
      
      {/* Cart Panel */}
      <CartPanel visible={state.isOpen} onClose={closeCart} />
    </React.Fragment>
  );
};

export default FurnitureDetailPage;
