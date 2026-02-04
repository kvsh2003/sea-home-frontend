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
  Pagination,
  Grid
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
import { normalizeImageUrl } from '../utils/imageUrl';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Search } = Input;
const { useBreakpoint } = Grid;

const FurniturePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Helper function to handle missing translations
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    if (!result || result === key) return fallback;
    return result;
  };
  const screens = useBreakpoint();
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

  // Responsive helpers
  const isMobile = !screens.md; // < 768px
  const isTablet = screens.md && !screens.lg; // >= 768px && < 992px
  const isTabletLarge = screens.lg && !screens.xl; // >= 992px && < 1200px (iPad Pro)
  const isSmallMobile = screens.xs; // < 576px
  const [filtersVisible, setFiltersVisible] = useState(!isMobile);

  // Update filters visibility when screen size changes
  useEffect(() => {
    setFiltersVisible(!isMobile);
  }, [isMobile]);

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
      thumbnail: normalizeImageUrl(product.thumbnail),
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
      label: translate('furniturePage.allFurniture', 'All Furniture'),
      children: null
    },
    {
      key: 'new',
      label: (
        <Badge count={translate('furniturePage.new', 'NEW')} size="small" offset={[10, 0]}>
          {translate('furniturePage.newArrivals', 'New Arrivals')}
        </Badge>
      ),
      children: null
    },
    {
      key: 'featured',
      label: (
        <Badge count="⭐" size="small" offset={[10, 0]}>
          {translate('furniturePage.featured', 'Featured')}
        </Badge>
      ),
      children: null
    },
    {
      key: 'bestseller',
      label: (
        <Badge count="🔥" size="small" offset={[10, 0]}>
          {translate('furniturePage.bestSellers', 'Best Sellers')}
        </Badge>
      ),
      children: null
    }
  ];

  return (
    <>
      <style>{`
        @media (max-width: 768px) {
          .furniture-page-container {
            overflow-x: hidden !important;
          }
          .furniture-page-container .ant-row {
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
          .furniture-page-container .ant-col-xs-24 {
            flex: 0 0 100% !important;
            max-width: 100% !important;
            padding-left: 8px !important;
            padding-right: 8px !important;
          }
          .furniture-page-container .ant-col-sm-24 {
            flex: 0 0 100% !important;
            max-width: 100% !important;
          }
        }
        @media (max-width: 576px) {
          .furniture-page-container .ant-col {
            padding-left: 6px !important;
            padding-right: 6px !important;
          }
        }
      `}</style>
      <div 
        className="furniture-page-container"
        style={{ 
          backgroundColor: '#fafafa', 
          minHeight: '100vh',
          width: '100%',
          maxWidth: '100%',
          overflowX: 'hidden',
          position: 'relative'
        }}
      >
             {/* Hero Section */}
       <div style={{
         background: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('/living-room-6479849_1280.jpg')`,
         backgroundSize: 'cover',
         backgroundPosition: 'center',
         backgroundRepeat: 'no-repeat',
         backgroundAttachment: 'fixed',
         padding: isSmallMobile ? '50px 0 30px 0' 
           : isMobile ? '60px 0 40px 0' 
           : isTabletLarge ? '70px 0 50px 0' 
           : '80px 0',
         textAlign: 'center',
         position: 'relative',
         minHeight: isMobile ? 'auto' : isTabletLarge ? '350px' : '400px',
         overflow: 'hidden',
         width: '100%',
         maxWidth: '100%',
         boxSizing: 'border-box'
       }}>
         {/* Cart Button - Top Right Corner */}
         <div style={{
           position: 'absolute',
           top: isSmallMobile ? '8px' 
             : isMobile ? '10px' 
             : isTabletLarge ? '15px' 
             : '20px',
           right: isSmallMobile ? '8px' 
             : isMobile ? '10px' 
             : isTabletLarge ? '15px' 
             : '20px',
           left: 'auto',
           zIndex: 10
         }}>
           <Button
             type="primary"
             size={isSmallMobile || isMobile ? 'small' : isTabletLarge ? 'middle' : 'large'}
             icon={isSmallMobile ? undefined : <ShoppingCartOutlined />}
             onClick={toggleCart}
             style={{
               background: 'rgba(255, 255, 255, 0.2)',
               border: '2px solid white',
               borderRadius: isSmallMobile || isMobile ? '6px' : '8px',
               color: 'white',
               backdropFilter: 'blur(10px)',
               boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
               fontSize: isSmallMobile ? '11px' 
                 : isMobile ? '12px' 
                 : isTabletLarge ? '13px' 
                 : '14px',
               padding: isSmallMobile ? '2px 6px' 
                 : isMobile ? '4px 8px' 
                 : isTabletLarge ? '6px 10px' 
                 : undefined,
               height: isSmallMobile ? '28px' 
                 : isMobile ? '32px' 
                 : isTabletLarge ? '36px' 
                 : undefined,
               minWidth: isSmallMobile ? '60px' : undefined
             }}
           >
             {isSmallMobile ? `${getTotalItems()}` : translate('furniturePage.cartWithCount', `Cart (${getTotalItems()})`).replace('{{count}}', String(getTotalItems()))}
           </Button>
         </div>
         
         <div style={{ 
           maxWidth: '1200px', 
           margin: '0 auto', 
           padding: isSmallMobile ? '0 12px' : isMobile ? '0 16px' : '0 24px',
           position: 'relative',
           zIndex: 1
         }}>
           <Title 
             level={1} 
             style={{ 
               color: 'white', 
               fontSize: isSmallMobile ? '22px' 
                 : isMobile ? '28px' 
                 : isTabletLarge ? '32px' 
                 : !screens.lg ? '36px' 
                 : '48px', 
               marginBottom: isSmallMobile ? '8px' 
                 : isMobile ? '12px' 
                 : isTabletLarge ? '14px' 
                 : '16px',
               lineHeight: isSmallMobile ? '1.2' 
                 : isMobile ? '1.3' 
                 : isTabletLarge ? '1.3' 
                 : '1.2',
               fontWeight: 700
             }}
           >
             {translate('furniturePage.heroTitle', 'Premium Furniture Collection')}
           </Title>
           <Paragraph style={{ 
             color: 'rgba(255, 255, 255, 0.9)', 
             fontSize: isSmallMobile ? '12px' 
               : isMobile ? '14px' 
               : isTabletLarge ? '15px' 
               : !screens.lg ? '16px' 
               : '20px',
             maxWidth: isTabletLarge ? '550px' : '600px',
             margin: isSmallMobile ? '0 auto 20px auto' 
               : isMobile ? '0 auto 24px auto' 
               : isTabletLarge ? '0 auto 28px auto' 
               : '0 auto 32px auto',
             padding: isMobile ? '0 8px' : '0',
             lineHeight: isSmallMobile ? '1.4' : '1.6'
           }}>
             {translate('furniturePage.heroSubtitle', 'Discover high-quality furniture pieces perfect for Japanese apartments and modern living spaces.')}
           </Paragraph>
           
           <div style={{ 
             maxWidth: isTabletLarge ? '450px' : '500px', 
             margin: '0 auto',
             padding: isMobile ? '0 8px' : '0'
           }}>
             <Search
               placeholder={isSmallMobile ? translate('furniturePage.search', 'Search...') : translate('furniturePage.searchPlaceholder', 'Search for furniture...')}
               allowClear
               enterButton={<SearchOutlined />}
               size={isSmallMobile ? 'small' 
                 : isMobile ? 'middle' 
                 : isTabletLarge ? 'middle' 
                 : 'large'}
               onSearch={handleSearch}
               style={{ borderRadius: '8px' }}
             />
           </div>
         </div>
       </div>

      {/* Main Content */}
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: isSmallMobile ? '16px 12px' : isMobile ? '20px 16px' : '40px 24px',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        
                 {/* Filters Section */}
                 <Card 
           style={{ 
             marginBottom: isMobile ? '16px' : '24px',
             borderRadius: '12px',
             width: '100%',
             boxSizing: 'border-box'
           }}
           title={
             isMobile ? (
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                 <span style={{ fontSize: '14px', fontWeight: 600 }}>
                   <FilterOutlined /> {translate('furniturePage.filters', 'Filters')}
                 </span>
                 <Button
                   type="link"
                   size="small"
                   onClick={() => setFiltersVisible(!filtersVisible)}
                   style={{ padding: 0, fontSize: '12px' }}
                 >
                   {filtersVisible ? translate('furniturePage.hide', 'Hide') : translate('furniturePage.show', 'Show')}
                 </Button>
               </div>
             ) : null
           }
         >
           {(filtersVisible || !isMobile) && (
             <Row gutter={[16, 16]} align="middle" justify={isMobile ? 'start' : 'space-between'}>
               <Col xs={24} sm={24} md={16}>
                 <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={24} md={6}>
                <Text strong style={{ 
                  fontSize: isSmallMobile ? '12px' : isMobile ? '13px' : '14px',
                  display: 'block',
                  marginBottom: isSmallMobile ? '4px' : '6px'
                }}>
                  {translate('furniturePage.category', 'Category')}:
                </Text>
                <Select
                  placeholder={translate('furniturePage.allCategories', 'All Categories')}
                  style={{ width: '100%', marginTop: isSmallMobile ? '4px' : '8px' }}
                  allowClear
                  size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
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
              
              <Col xs={24} sm={24} md={6}>
                <Text strong style={{ 
                  fontSize: isSmallMobile ? '12px' : isMobile ? '13px' : '14px',
                  display: 'block',
                  marginBottom: isSmallMobile ? '4px' : '6px'
                }}>
                  {translate('furniturePage.sortBy', 'Sort By')}:
                </Text>
                <Select
                  value={sortBy}
                  style={{ width: '100%', marginTop: isSmallMobile ? '4px' : '8px' }}
                  size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
                  onChange={(value) => setSortBy(value)}
                >
                  <Option value="createdAt">{translate('furniturePage.newest', 'Newest')}</Option>
                  <Option value="price">{translate('furniturePage.price', 'Price')}</Option>
                  <Option value="rating">{translate('furniturePage.rating', 'Rating')}</Option>
                  <Option value="sales">{translate('furniturePage.popularity', 'Popularity')}</Option>
                  <Option value="name">{translate('furniturePage.name', 'Name')}</Option>
                </Select>
              </Col>
              
              <Col xs={24} sm={24} md={6}>
                <Text strong style={{ 
                  fontSize: isSmallMobile ? '12px' : isMobile ? '13px' : '14px',
                  display: 'block',
                  marginBottom: isSmallMobile ? '4px' : '6px'
                }}>
                  {translate('furniturePage.order', 'Order')}:
                </Text>
                <Select
                  value={sortOrder}
                  style={{ width: '100%', marginTop: isSmallMobile ? '4px' : '8px' }}
                  size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
                  onChange={(value) => setSortOrder(value)}
                >
                  <Option value="desc">{translate('furniturePage.highToLow', 'High to Low')}</Option>
                  <Option value="asc">{translate('furniturePage.lowToHigh', 'Low to High')}</Option>
                </Select>
              </Col>
              
                           <Col xs={24} sm={24} md={6}>
                 <Text strong style={{ 
                   fontSize: isSmallMobile ? '11px' : isMobile ? '12px' : '14px',
                   display: 'block',
                   marginBottom: isSmallMobile ? '4px' : '6px',
                   wordBreak: 'break-word'
                 }}>
                   {translate('furniturePage.priceRange', `Price: ¥${priceRange[0].toLocaleString()} - ¥${priceRange[1].toLocaleString()}`).replace('{{min}}', priceRange[0].toLocaleString()).replace('{{max}}', priceRange[1].toLocaleString())}
                 </Text>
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
                   style={{ marginTop: isSmallMobile ? '4px' : '8px' }}
                 />
               </Col>
                 </Row>
               </Col>
               
               <Col xs={24} sm={24} md={8}>
                 <Button
                   type="primary"
                   icon={<ShoppingCartOutlined />}
                   onClick={toggleCart}
                   size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
                   style={{
                     background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                     border: 'none',
                     borderRadius: '8px',
                     width: '100%',
                     marginTop: isMobile ? '8px' : '0'
                   }}
                 >
                   {translate('furniturePage.cartWithCount', `Cart (${getTotalItems()})`).replace('{{count}}', String(getTotalItems()))}
                 </Button>
               </Col>
             </Row>
           )}
        </Card>

        {/* Tabs */}
        <div style={{ 
          marginBottom: isMobile ? '16px' : '24px',
          overflowX: 'auto',
          overflowY: 'hidden',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}>
          <style>{`
            .furniture-tabs::-webkit-scrollbar {
              display: none;
            }
            .furniture-tabs .ant-tabs-nav {
              margin-bottom: ${isMobile ? '12px' : '24px'} !important;
            }
            .furniture-tabs .ant-tabs-tab {
              padding: ${isSmallMobile ? '8px 12px' : isMobile ? '10px 16px' : '12px 24px'} !important;
              font-size: ${isSmallMobile ? '12px' : isMobile ? '13px' : '14px'} !important;
              white-space: nowrap !important;
            }
            @media (max-width: 768px) {
              .furniture-tabs .ant-tabs-nav-list {
                flex-wrap: nowrap !important;
                overflow-x: auto !important;
              }
            }
          `}</style>
          <Tabs
            className="furniture-tabs"
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPagination(prev => ({ ...prev, current: 1 }));
            }}
            items={tabItems.map(item => ({
              ...item,
              label: isSmallMobile ? (
                typeof item.label === 'string' ? item.label.substring(0, 8) : item.label
              ) : item.label
            }))}
            tabBarStyle={{
              marginBottom: isMobile ? '12px' : '24px',
              overflowX: 'auto',
              overflowY: 'hidden',
              WebkitOverflowScrolling: 'touch'
            }}
            size={isSmallMobile ? 'small' : isMobile ? 'small' : 'middle'}
            tabPosition="top"
            type="line"
            centered={!isMobile}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ 
            textAlign: 'center', 
            padding: isMobile ? '40px 0' : '60px 0' 
          }}>
            <Spin size={isMobile ? 'default' : 'large'} />
            <div style={{ marginTop: '16px' }}>
              <Text style={{ fontSize: isMobile ? '14px' : '16px' }}>
                {translate('furniturePage.loading', 'Loading furniture...')}
              </Text>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && furniture.length === 0 && (
          <Empty
            description={translate('furniturePage.noFurnitureFound', 'No furniture found')}
            style={{ padding: isMobile ? '40px 0' : '60px 0' }}
          >
            <Button 
              type="primary" 
              size={isMobile ? 'middle' : 'large'}
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('');
                setPriceRange([0, 100000]);
                setActiveTab('all');
              }}
            >
              {translate('furniturePage.clearFilters', 'Clear Filters')}
            </Button>
          </Empty>
        )}

        {/* Furniture Grid */}
        {!loading && furniture.length > 0 && (
          <>
            <Row 
              gutter={isSmallMobile ? [12, 12] : isMobile ? [16, 16] : [24, 24]}
              style={{ 
                width: '100%',
                margin: 0
              }}
            >
              {furniture.map((product) => (
                <Col 
                  xs={24} 
                  sm={24} 
                  md={12} 
                  lg={8} 
                  xl={6} 
                  key={product._id}
                  style={{ 
                    paddingLeft: isSmallMobile ? '6px' : isMobile ? '8px' : '12px',
                    paddingRight: isSmallMobile ? '6px' : isMobile ? '8px' : '12px',
                    marginBottom: isMobile ? '16px' : '0'
                  }}
                >
                  <Card
                    hoverable
                    onClick={() => navigate(`/furniture/${product._id}`)}
                    style={{ 
                      borderRadius: isMobile ? '8px' : '12px',
                      overflow: 'hidden',
                      height: '100%',
                      cursor: 'pointer',
                      boxShadow: isMobile ? '0 2px 8px rgba(0,0,0,0.1)' : '0 4px 12px rgba(0,0,0,0.15)'
                    }}
                    cover={
                      <div style={{ 
                        position: 'relative', 
                        height: isSmallMobile ? '160px' : isMobile ? '180px' : '200px', 
                        overflow: 'hidden',
                        backgroundColor: '#f0f0f0'
                      }}>
                        <img
                          alt={product.name}
                          src={normalizeImageUrl(product.thumbnail)}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transition: 'transform 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (!isMobile) {
                              e.currentTarget.style.transform = 'scale(1.05)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scale(1)';
                          }}
                          onError={(e) => {
                            // If image fails to load, show placeholder
                            const target = e.currentTarget;
                            if (!target.src.includes('placeholder')) {
                              target.src = 'https://via.placeholder.com/300x200/667eea/ffffff?text=No+Image';
                            }
                          }}
                        />
                        {/* Status badges */}
                        <div style={{ 
                          position: 'absolute', 
                          top: isSmallMobile ? '3px' : isMobile ? '4px' : '8px', 
                          left: isSmallMobile ? '3px' : isMobile ? '4px' : '8px',
                          zIndex: 2
                        }}>
                                                   {product.isNewProduct && (
                           <Tag 
                             color="green" 
                             style={{ 
                               margin: '0 0 3px 0', 
                               display: 'block',
                               fontSize: isSmallMobile ? '9px' : isMobile ? '10px' : '12px',
                               padding: isSmallMobile ? '0 3px' : isMobile ? '0 4px' : '0 6px',
                               lineHeight: isSmallMobile ? '16px' : '18px'
                             }}
                           >
                             {translate('furniturePage.new', 'NEW')}
                           </Tag>
                         )}
                          {product.isFeatured && (
                            <Tag 
                              color="gold" 
                              style={{ 
                                margin: '0 0 3px 0', 
                                display: 'block',
                                fontSize: isSmallMobile ? '9px' : isMobile ? '10px' : '12px',
                                padding: isSmallMobile ? '0 3px' : isMobile ? '0 4px' : '0 6px',
                                lineHeight: isSmallMobile ? '16px' : '18px'
                              }}
                            >
                              {translate('furniturePage.featured', 'FEATURED')}
                            </Tag>
                          )}
                          {product.isBestSeller && (
                            <Tag 
                              color="red" 
                              style={{ 
                                margin: 0, 
                                display: 'block',
                                fontSize: isSmallMobile ? '9px' : isMobile ? '10px' : '12px',
                                padding: isSmallMobile ? '0 3px' : isMobile ? '0 4px' : '0 6px',
                                lineHeight: isSmallMobile ? '16px' : '18px'
                              }}
                            >
                              {translate('furniturePage.best', 'BEST')}
                            </Tag>
                          )}
                        </div>
                        
                        {/* Price badge - removed duplicate */}
                      </div>
                    }
                    styles={{
              body: {
                padding: isSmallMobile ? '10px' : isMobile ? '12px' : '16px'
              }
            }}
                  >
                    <div style={{ marginBottom: isSmallMobile ? '4px' : isMobile ? '6px' : '8px' }}>
                      <Tag 
                        color="blue" 
                        style={{ 
                          fontSize: isSmallMobile ? '8px' : isMobile ? '9px' : '10px',
                          padding: isSmallMobile ? '0 3px' : isMobile ? '0 4px' : '0 6px',
                          lineHeight: isSmallMobile ? '16px' : '18px'
                        }}
                      >
                        {product.category.toUpperCase()}
                      </Tag>
                    </div>
                    
                    <Title level={5} style={{ 
                      margin: '0 0 6px 0', 
                      fontSize: isSmallMobile ? '13px' : isMobile ? '14px' : '16px',
                      height: isSmallMobile ? '36px' : isMobile ? '40px' : '44px',
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      lineHeight: isSmallMobile ? '1.2' : isMobile ? '1.3' : '1.4',
                      fontWeight: 600
                    }}>
                      {product.name}
                    </Title>
                    
                    <div style={{ marginBottom: isSmallMobile ? '6px' : isMobile ? '8px' : '12px' }}>
                      <Space align="center" size={isSmallMobile ? 'small' : isMobile ? 'small' : 'middle'}>
                        <Rate 
                          disabled 
                          value={product.rating} 
                          style={{ fontSize: isSmallMobile ? '10px' : isMobile ? '12px' : '14px' }} 
                        />
                        <Text type="secondary" style={{ 
                          fontSize: isSmallMobile ? '10px' : isMobile ? '11px' : '12px' 
                        }}>
                          ({product.reviewCount})
                        </Text>
                      </Space>
                    </div>
                    
                    <div style={{ marginBottom: isSmallMobile ? '6px' : isMobile ? '8px' : '12px' }}>
                      <Space align="baseline">
                        <Text strong style={{ 
                          fontSize: isSmallMobile ? '14px' : isMobile ? '16px' : '18px', 
                          color: '#ff6b35',
                          fontWeight: 700
                        }}>
                          ¥{product.price.toLocaleString()}
                        </Text>
                      </Space>
                    </div>

                    {!isSmallMobile && (
                      <div style={{ marginBottom: isMobile ? '8px' : '12px' }}>
                        <Space size={isMobile ? 'small' : 'middle'}>
                          <Avatar 
                            src={product.vendor?.companyName} 
                            size="small" 
                            icon={<UserOutlined />} 
                          />
                          <Text 
                            type="secondary" 
                            style={{ 
                              fontSize: isMobile ? '11px' : '12px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: isMobile ? '100px' : 'none'
                            }}
                          >
                            {product.vendor?.companyName}
                          </Text>
                        </Space>
                      </div>
                    )}
                    
                    <Row gutter={isSmallMobile ? 3 : isMobile ? 4 : 8} style={{ marginTop: isSmallMobile ? '4px' : '0' }}>
                      <Col span={isSmallMobile ? 16 : isMobile ? 14 : 12}>
                        <Button
                          type="primary"
                          icon={!isSmallMobile ? <ShoppingCartOutlined /> : undefined}
                          size="small"
                          block
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                          style={{ 
                            borderRadius: isMobile ? '4px' : '6px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none',
                            fontSize: isSmallMobile ? '10px' : isMobile ? '11px' : '12px',
                            height: isSmallMobile ? '26px' : isMobile ? '28px' : '32px',
                            padding: isSmallMobile ? '0 4px' : undefined
                          }}
                        >
                          {isSmallMobile ? translate('furniturePage.cart', 'Cart') : isMobile ? translate('furniturePage.cart', 'Cart') : translate('furniturePage.addToCart', 'Add to Cart')}
                        </Button>
                      </Col>
                      <Col span={isSmallMobile ? 4 : isMobile ? 5 : 6}>
                        <Button
                          icon={<HeartOutlined />}
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToWishlist(product);
                          }}
                          style={{ 
                            borderRadius: isMobile ? '4px' : '6px',
                            width: '100%',
                            height: isSmallMobile ? '26px' : isMobile ? '28px' : '32px',
                            padding: 0
                          }}
                        />
                      </Col>
                      <Col span={isSmallMobile ? 4 : isMobile ? 5 : 6}>
                        <Button
                          icon={<EyeOutlined />}
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/furniture/${product._id}`);
                          }}
                          style={{ 
                            borderRadius: isMobile ? '4px' : '6px',
                            width: '100%',
                            height: isSmallMobile ? '26px' : isMobile ? '28px' : '32px',
                            padding: 0
                          }}
                        />
                      </Col>
                    </Row>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Pagination */}
            <div style={{ 
              textAlign: 'center', 
              marginTop: isSmallMobile ? '20px' : isMobile ? '24px' : '40px',
              padding: isSmallMobile ? '0 4px' : isMobile ? '0 8px' : '0',
              overflowX: 'auto'
            }}>
              <Pagination
                current={pagination.current}
                total={pagination.total}
                pageSize={pagination.pageSize}
                showSizeChanger={screens.md}
                showQuickJumper={screens.md && !isTablet}
                showTotal={screens.md ? ((total, range) => 
                  translate('furniturePage.paginationTotal', `${range[0]}-${range[1]} of ${total} items`).replace('{{start}}', String(range[0])).replace('{{end}}', String(range[1])).replace('{{total}}', String(total))
                ) : undefined}
                size={isSmallMobile ? 'small' : isMobile ? 'small' : 'default'}
                simple={isSmallMobile}
                responsive={true}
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
          padding: isSmallMobile ? '30px 12px' : isMobile ? '40px 16px' : '60px 24px',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          borderRadius: isMobile ? '12px' : '16px',
          marginTop: isSmallMobile ? '30px' : isMobile ? '40px' : '60px'
        }}>
          <Title 
            level={2} 
            style={{ 
              marginBottom: isSmallMobile ? '8px' : isMobile ? '12px' : '16px',
              fontSize: isSmallMobile ? '18px' : isMobile ? '20px' : !screens.lg ? '24px' : '30px',
              lineHeight: isSmallMobile ? '1.3' : '1.4'
            }}
          >
            {translate('furniturePage.vendorTitle', 'Are you a furniture vendor?')}
          </Title>
          <Paragraph style={{ 
            fontSize: isSmallMobile ? '12px' : isMobile ? '14px' : !screens.lg ? '16px' : '18px', 
            marginBottom: isSmallMobile ? '20px' : '32px',
            maxWidth: '600px',
            margin: isSmallMobile ? '0 auto 20px auto' : '0 auto 32px auto',
            padding: isMobile ? '0 8px' : '0',
            lineHeight: isSmallMobile ? '1.5' : '1.6'
          }}>
            {translate('furniturePage.vendorDescription', 'Join our platform and reach thousands of customers looking for quality furniture.')}
          </Paragraph>
          <Space 
            direction={isMobile ? 'vertical' : 'horizontal'}
            size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            <Link to="/furniture-vendor/register" style={{ width: isMobile ? '100%' : 'auto', display: 'block' }}>
              <Button 
                type="primary" 
                size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'} 
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  width: isMobile ? '100%' : 'auto',
                  minWidth: isMobile ? '100%' : '160px',
                  fontSize: isSmallMobile ? '12px' : undefined
                }}
              >
                {translate('furniturePage.becomeAVendor', 'Become a Vendor')}
              </Button>
            </Link>
            <Link to="/furniture-vendor/login" style={{ width: isMobile ? '100%' : 'auto', display: 'block' }}>
              <Button 
                size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'} 
                style={{ 
                  borderRadius: '8px',
                  width: isMobile ? '100%' : 'auto',
                  minWidth: isMobile ? '100%' : '160px',
                  fontSize: isSmallMobile ? '12px' : undefined
                }}
              >
                {translate('furniturePage.vendorLogin', 'Vendor Login')}
              </Button>
            </Link>
          </Space>
        </div>
      </div>
      
             <Footer />
     </div>
     </>
   );
 };

export default FurniturePage;