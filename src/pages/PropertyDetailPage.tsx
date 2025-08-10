import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Space, 
  Tag, 
  Divider, 
  List, 
  Avatar, 
  Rate, 
  Statistic,
  Carousel,
  Modal,
  Form,
  Input,
  Select,
  message,
  Descriptions,
  Progress,
  Spin,
  Alert,
  Badge,
  Tooltip
} from 'antd';
import { 
  HeartOutlined, 
  ShareAltOutlined, 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined,
  HomeOutlined,
  UserOutlined,
  CalendarOutlined,
  StarOutlined,
  EyeOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  BankOutlined,
  CarOutlined,
  WifiOutlined,
  FireOutlined,
  SafetyOutlined,
  ShopOutlined,
  MedicineBoxOutlined,
  BookOutlined,
  CoffeeOutlined,
  FormOutlined,
  DollarOutlined,
  BuildOutlined,
  LinkOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { Property } from '../types/Property';
import apartmentService, { Apartment, Company, NearbyStation } from '../services/apartmentService';
import nearbyStationsService from '../services/nearbyStationsService';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();
  const [nearbyStations, setNearbyStations] = useState<NearbyStation[]>([]);
  const [stationsLoading, setStationsLoading] = useState(false);

  // Fetch nearby stations based on apartment coordinates
  const fetchNearbyStations = async (apartment: Apartment): Promise<void> => {
    try {
      setStationsLoading(true);
      let latitude: number, longitude: number;
      
      // Use apartment coordinates if available
      if (apartment.latitude && apartment.longitude) {
        latitude = apartment.latitude;
        longitude = apartment.longitude;
      } else {
        // Try to get coordinates from location string
        const defaultCoords = getDefaultCoordinates(apartment.location);
        if (defaultCoords) {
          latitude = defaultCoords.latitude;
          longitude = defaultCoords.longitude;
        } else {
          // Fallback to Tokyo coordinates
          latitude = 35.6762;
          longitude = 139.6503;
        }
      }
      
      console.log('🔍 Fetching nearby stations for coordinates:', { latitude, longitude });
      const stations = await nearbyStationsService.getNearbyStations(latitude, longitude);
      setNearbyStations(stations);
      console.log('✅ Fetched nearby stations:', stations);
    } catch (error) {
      console.error('❌ Error fetching nearby stations:', error);
      // Set empty array on error
      setNearbyStations([]);
    } finally {
      setStationsLoading(false);
    }
  };

  // Helper function to get map URL
  const getMapEmbedUrl = (apartment: Apartment): string | null => {
    // If we have coordinates, use them
    if (apartment.latitude && apartment.longitude) {
      return `https://maps.google.com/maps?q=${apartment.latitude},${apartment.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
    
    // Try to get default coordinates based on location
    if (apartment.location) {
      const defaultCoords = getDefaultCoordinates(apartment.location);
      if (defaultCoords) {
        return `https://maps.google.com/maps?q=${defaultCoords.latitude},${defaultCoords.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      
      // Fallback to address search
      const encodedLocation = encodeURIComponent(apartment.location + ', Japan');
      return `https://maps.google.com/maps?q=${encodedLocation}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
    
    return null;
  };

  // Helper function to get default coordinates for Tokyo areas (for testing)
  const getDefaultCoordinates = (location: string): { latitude: number; longitude: number } | null => {
    const tokyoAreas: { [key: string]: { latitude: number; longitude: number } } = {
      'shibuya': { latitude: 35.6598, longitude: 139.7036 },
      'shinjuku': { latitude: 35.6938, longitude: 139.7034 },
      'harajuku': { latitude: 35.6704, longitude: 139.7026 },
      'roppongi': { latitude: 35.6627, longitude: 139.7314 },
      'ginza': { latitude: 35.6762, longitude: 139.7651 },
      'tokyo': { latitude: 35.6762, longitude: 139.6503 },
      'default': { latitude: 35.6762, longitude: 139.6503 } // Tokyo Station
    };

    const locationLower = location.toLowerCase();
    for (const area in tokyoAreas) {
      if (locationLower.includes(area)) {
        return tokyoAreas[area];
      }
    }
    
    return tokyoAreas.default;
  };

  useEffect(() => {
    const loadProperty = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await apartmentService.getApartmentById(id);
        
        if (response.success && response.data) {
          const apartmentData = response.data as Apartment;
          
          // Validate that we have the required data
          if (!apartmentData.title || !apartmentData.description) {
            setError('Invalid property data');
            return;
          }
          
          setApartment(apartmentData);
          
          // Fetch nearby stations based on apartment coordinates
          await fetchNearbyStations(apartmentData);
        } else {
          setError('Property not found');
        }
      } catch (error: any) {
        console.error('Error loading property:', error);
        setError(error.response?.data?.message || 'Failed to load property');
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [id, fetchNearbyStations]);

  const handleContactSubmit = (values: any) => {
    console.log('Contact form submitted:', values);
    message.success('Your message has been sent! We will contact you soon.');
    setContactModalVisible(false);
    contactForm.resetFields();
  };

  const handleFavorite = () => {
    message.success('Property added to favorites!');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: apartment?.title || 'Property',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      message.success('Link copied to clipboard!');
    }
  };

  const handleApplyNow = () => {
    navigate(`/application-form?apartmentId=${apartment?._id}`);
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>
          <Text>Loading property details...</Text>
        </div>
      </div>
    );
  }

  if (error || !apartment) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Text type="danger">{error || 'Property not found'}</Text>
        <br />
        <Space style={{ marginTop: 16 }}>
          <Button type="primary" onClick={() => navigate('/properties')}>
            Back to Properties
          </Button>
          {error && (
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          )}
        </Space>
      </div>
    );
  }

  return (
    <div className="property-detail-page" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Section */}
      <div style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              {apartment.title}
            </Title>
            <Space style={{ marginTop: 8 }}>
              <Tag icon={<EnvironmentOutlined />} color="blue">{apartment.location}</Tag>
              <Tag color={apartment.status === 'active' ? 'green' : 'red'}>
                {apartment.status.toUpperCase()}
              </Tag>
              {apartment.isFeatured && <Tag color="gold">FEATURED</Tag>}
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<HeartOutlined />} onClick={handleFavorite}>
                Favorite
              </Button>
              <Button icon={<ShareAltOutlined />} onClick={handleShare}>
                Share
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      <Row gutter={[24, 24]}>
        {/* Main Content */}
        <Col xs={24} lg={16}>
          {/* Image Carousel */}
          <Card style={{ marginBottom: 24 }}>
            {apartment.images && apartment.images.length > 0 ? (
              <Carousel autoplay>
                {apartment.images.map((image, index) => (
                  <div key={index}>
                    <img 
                      src={image} 
                      alt={`${apartment.title} - Image ${index + 1}`}
                      style={{ width: '100%', height: '400px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/600x400?text=No+Image+Available';
                      }}
                    />
                  </div>
                ))}
              </Carousel>
            ) : (
              <div style={{ 
                width: '100%', 
                height: '400px', 
                background: '#f0f0f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#999'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <HomeOutlined style={{ fontSize: '48px', marginBottom: 16 }} />
                  <div>No images available</div>
                </div>
              </div>
            )}
          </Card>

          {/* Pricing Information */}
          <Card title={<><DollarOutlined /> Pricing Details</>} style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Monthly Rent"
                  value={apartment.rent}
                  prefix="¥"
                  suffix="/month"
                  valueStyle={{ color: '#1890ff', fontSize: '28px', fontWeight: 'bold' }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Initial Payment"
                  value={apartment.deposit || 0}
                  prefix="¥"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Key Money"
                  value={apartment.keyMoney || 0}
                  prefix="¥"
                  valueStyle={{ color: '#faad14' }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title="Maintenance Fee"
                  value={apartment.maintenanceFee || 0}
                  prefix="¥"
                  suffix="/month"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
            </Row>

            <Alert
              style={{ marginTop: 16 }}
              message="Initial Cost Breakdown"
              description={
                <div>
                  <Text>Total Initial Cost: <Text strong>¥{((apartment.deposit || 0) + (apartment.keyMoney || 0)).toLocaleString()}</Text></Text>
                  <br />
                  <Text>Monthly Total: <Text strong>¥{(apartment.rent + (apartment.maintenanceFee || 0)).toLocaleString()}</Text></Text>
                </div>
              }
              type="info"
              showIcon
            />
          </Card>

          {/* Property Information */}
          <Card title={<><HomeOutlined /> Property Details</>} style={{ marginBottom: 24 }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Size">{apartment.size} sqm</Descriptions.Item>
              <Descriptions.Item label="Layout">{apartment.layout}</Descriptions.Item>
              <Descriptions.Item label="Location" span={2}>
                <Space>
                  <EnvironmentOutlined />
                  {apartment.location}
                </Space>
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            <div>
              <Title level={4}>Description</Title>
              <div style={{ 
                background: '#fafafa', 
                border: '1px solid #d9d9d9', 
                borderRadius: '8px',
                padding: '16px',
                marginTop: '12px'
              }}>
                <table style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse',
                  fontSize: '14px',
                  lineHeight: '1.6'
                }}>
                  <tbody>
                    <tr>
                      <td style={{ 
                        padding: '12px', 
                        borderBottom: '1px solid #f0f0f0',
                        verticalAlign: 'top',
                        fontWeight: '500',
                        color: '#262626',
                        width: '120px'
                      }}>
                        Property Details:
                      </td>
                      <td style={{ 
                        padding: '12px', 
                        borderBottom: '1px solid #f0f0f0',
                        verticalAlign: 'top',
                        color: '#595959'
                      }}>
                        {apartment.description}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </Card>

          {/* Property Features */}
          <Card title={<><CheckCircleOutlined /> Property Features</>} style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Badge 
                    status={apartment.furnished ? 'success' : 'default'} 
                    text={apartment.furnished ? 'Furnished' : 'Unfurnished'}
                  />
                  <div style={{ marginTop: 8 }}>
                    <HomeOutlined style={{ fontSize: '24px', color: apartment.furnished ? '#52c41a' : '#d9d9d9' }} />
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Badge 
                    status={apartment.petFriendly ? 'success' : 'default'} 
                    text={apartment.petFriendly ? 'Pet Friendly' : 'No Pets Allowed'}
                  />
                  <div style={{ marginTop: 8 }}>
                    <span style={{ fontSize: '24px' }}>🐕</span>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Badge 
                    status={apartment.visaFriendly ? 'success' : 'default'} 
                    text={apartment.visaFriendly ? 'Visa Friendly' : 'Visa Requirements Apply'}
                  />
                  <div style={{ marginTop: 8 }}>
                    <FormOutlined style={{ fontSize: '24px', color: apartment.visaFriendly ? '#52c41a' : '#d9d9d9' }} />
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Badge 
                    status={apartment.noGuarantor ? 'success' : 'default'} 
                    text={apartment.noGuarantor ? 'No Guarantor Required' : 'Guarantor Required'}
                  />
                  <div style={{ marginTop: 8 }}>
                    <SafetyOutlined style={{ fontSize: '24px', color: apartment.noGuarantor ? '#52c41a' : '#d9d9d9' }} />
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Badge 
                    status={apartment.isFeatured ? 'success' : 'default'} 
                    text={apartment.isFeatured ? 'Featured Property' : 'Standard Listing'}
                  />
                  <div style={{ marginTop: 8 }}>
                    <StarOutlined style={{ fontSize: '24px', color: apartment.isFeatured ? '#faad14' : '#d9d9d9' }} />
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Badge 
                    status={apartment.status === 'active' ? 'success' : 'error'} 
                    text={apartment.status === 'active' ? 'Available Now' : 'Not Available'}
                  />
                  <div style={{ marginTop: 8 }}>
                    <CheckCircleOutlined style={{ fontSize: '24px', color: apartment.status === 'active' ? '#52c41a' : '#ff4d4f' }} />
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Location & Transportation */}
          <Card title={<><EnvironmentOutlined /> Location & Transportation</>} style={{ marginBottom: 24 }}>
            {/* Google Maps Embed */}
            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 16 }}>Map Location</Title>
              <div style={{ 
                width: '100%', 
                height: '300px', 
                border: '1px solid #d9d9d9', 
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                {(() => {
                  const mapUrl = getMapEmbedUrl(apartment);
                  return mapUrl ? (
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      src={mapUrl}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Property Location"
                    ></iframe>
                  ) : (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    backgroundColor: '#f5f5f5',
                    color: '#999'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <EnvironmentOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                      <div>Map not available</div>
                      <Text type="secondary">Location: {apartment.location}</Text>
                    </div>
                  </div>
                  );
                })()}
              </div>
              <div style={{ marginTop: 8, textAlign: 'center' }}>
                <Button 
                  type="link" 
                  icon={<LinkOutlined />}
                  onClick={() => {
                    let mapUrl;
                    if (apartment.latitude && apartment.longitude) {
                      mapUrl = `https://www.google.com/maps?q=${apartment.latitude},${apartment.longitude}`;
                    } else if (apartment.location) {
                      const defaultCoords = getDefaultCoordinates(apartment.location);
                      if (defaultCoords) {
                        mapUrl = `https://www.google.com/maps?q=${defaultCoords.latitude},${defaultCoords.longitude}`;
                      } else {
                        mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(apartment.location + ', Japan')}`;
                      }
                    } else {
                      mapUrl = 'https://www.google.com/maps';
                    }
                    window.open(mapUrl, '_blank');
                  }}
                >
                  Open in Google Maps
                </Button>
              </div>
            </div>

            {/* Nearby Stations */}
            <div>
              <Title level={5} style={{ marginBottom: 16 }}>
                <span style={{ marginRight: 8 }}>🚇</span>
                Nearby Train Stations
              </Title>
              
              {stationsLoading ? (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '40px 20px',
                  background: '#fafafa',
                  borderRadius: '8px'
                }}>
                  <Spin size="large" />
                  <div style={{ marginTop: 16 }}>
                    <Text type="secondary">Finding nearby train stations...</Text>
                  </div>
                </div>
              ) : (
                <>
                  <Row gutter={[16, 16]}>
                    {nearbyStations.map((station, index) => (
                      <Col xs={24} sm={8} key={index}>
                        <Card 
                          size="small" 
                          style={{ 
                            textAlign: 'center',
                            background: index === 0 ? 'linear-gradient(135deg, #e8f5e8 0%, #f0f9ff 100%)' : '#fafafa',
                            border: index === 0 ? '2px solid #52c41a' : '1px solid #d9d9d9'
                          }}
                        >
                          <div style={{ marginBottom: 8 }}>
                            <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                              {station.name}
                            </Text>
                            {index === 0 && <Tag color="green" style={{ marginLeft: 8 }}>Nearest</Tag>}
                          </div>
                          <div style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              {station.line}
                            </Text>
                          </div>
                          <Space direction="vertical" size={4}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <EnvironmentOutlined style={{ color: '#52c41a', marginRight: 4 }} />
                              <Text strong>{station.distance}km</Text>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <span style={{ marginRight: 4 }}>🚶</span>
                              <Text>{station.walkingTime} min walk</Text>
                            </div>
                          </Space>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                  
                  {nearbyStations.length === 0 && (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '40px 20px',
                      background: '#fafafa',
                      borderRadius: '8px'
                    }}>
                      <Text type="secondary">
                        <span style={{ fontSize: '24px', marginRight: 8 }}>🚇</span>
                        No nearby train stations found
                      </Text>
                    </div>
                  )}
                </>
              )}
            </div>
          </Card>

          {/* Additional Information */}
          <Card title={<><CalendarOutlined /> Additional Information</>} style={{ marginBottom: 24 }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Property ID">{apartment._id}</Descriptions.Item>
              <Descriptions.Item label="Listed Date">
                {new Date(apartment.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {new Date(apartment.updatedAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Descriptions.Item>
              <Descriptions.Item label="Company">
                {typeof apartment.company === 'object' && apartment.company !== null
                  ? apartment.company.name 
                  : typeof apartment.company === 'string'
                  ? apartment.company
                  : 'SeaHome Net'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Sidebar */}
        <Col xs={24} lg={8}>
          {/* Action Card */}
          <Card title="Take Action" style={{ marginBottom: 24, backgroundColor: '#f9f9f9' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button 
                type="primary" 
                size="large" 
                icon={<FormOutlined />}
                block
                onClick={handleApplyNow}
                style={{ 
                  height: '50px', 
                  fontSize: '16px',
                  background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
                  border: 'none'
                }}
              >
                Apply Now
              </Button>
              <Button 
                size="large" 
                icon={<PhoneOutlined />}
                block
                onClick={() => setContactModalVisible(true)}
                style={{ height: '45px' }}
              >
                Contact Agent
              </Button>
              <Button 
                icon={<HeartOutlined />} 
                size="large"
                block
                onClick={handleFavorite}
                style={{ height: '45px' }}
              >
                Add to Favorites
              </Button>
              <Button 
                icon={<ShareAltOutlined />} 
                size="large"
                block
                onClick={handleShare}
                style={{ height: '45px' }}
              >
                Share Property
              </Button>
            </Space>
          </Card>

          {/* Quick Info Card */}
          <Card title="Quick Information" style={{ marginBottom: 24 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><DollarOutlined /> Monthly Rent:</Text>
                <Text strong style={{ color: '#1890ff', fontSize: '18px' }}>¥{apartment.rent.toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><HomeOutlined /> Size:</Text>
                <Text strong>{apartment.size} sqm</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><BuildOutlined /> Layout:</Text>
                <Text strong>{apartment.layout}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><EnvironmentOutlined /> Location:</Text>
                <Text strong style={{ textAlign: 'right', maxWidth: '60%' }}>{apartment.location}</Text>
              </div>
            </Space>
          </Card>

          {/* Features Summary */}
          <Card title="Key Features" style={{ marginBottom: 24 }}>
            <List
              dataSource={[
                { 
                  icon: <HomeOutlined style={{ color: apartment.furnished ? '#52c41a' : '#d9d9d9' }} />, 
                  text: 'Furnished', 
                  value: apartment.furnished 
                },
                { 
                  icon: <span style={{ fontSize: '16px' }}>🐕</span>, 
                  text: 'Pet Friendly', 
                  value: apartment.petFriendly 
                },
                { 
                  icon: <FormOutlined style={{ color: apartment.visaFriendly ? '#52c41a' : '#d9d9d9' }} />, 
                  text: 'Visa Friendly', 
                  value: apartment.visaFriendly 
                },
                { 
                  icon: <SafetyOutlined style={{ color: apartment.noGuarantor ? '#52c41a' : '#d9d9d9' }} />, 
                  text: 'No Guarantor', 
                  value: apartment.noGuarantor 
                },
                { 
                  icon: <StarOutlined style={{ color: apartment.isFeatured ? '#faad14' : '#d9d9d9' }} />, 
                  text: 'Featured', 
                  value: apartment.isFeatured 
                }
              ]}
              renderItem={item => (
                <List.Item style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <List.Item.Meta
                    avatar={item.icon}
                    title={<Text style={{ fontSize: '14px' }}>{item.text}</Text>}
                    description={
                      <Tag color={item.value ? 'green' : 'default'}>
                        {item.value ? 'Yes' : 'No'}
                      </Tag>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>

          {/* Location Summary */}
          <Card title="Location Summary" style={{ marginBottom: 24 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ 
                background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #bae7ff'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                  <EnvironmentOutlined style={{ color: '#1890ff', marginRight: '8px', fontSize: '16px' }} />
                  <Text strong style={{ color: '#1890ff' }}>Address</Text>
                </div>
                <Text style={{ fontSize: '14px' }}>{apartment.location}</Text>
              </div>
              
              {nearbyStations.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '16px', marginRight: '8px' }}>🚇</span>
                    <Text strong>Nearest Station</Text>
                  </div>
                  <div style={{ 
                    background: '#f6ffed',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #b7eb8f'
                  }}>
                    <Text strong style={{ color: '#52c41a', display: 'block', marginBottom: '4px' }}>
                      {nearbyStations[0].name}
                    </Text>
                    <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                      {nearbyStations[0].line}
                    </Text>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: '12px' }}>
                        <EnvironmentOutlined /> {nearbyStations[0].distance}km
                      </Text>
                      <Text style={{ fontSize: '12px' }}>
                        🚶 {nearbyStations[0].walkingTime} min
                      </Text>
                    </div>
                  </div>
                </div>
              )}
              
              <Button 
                block
                icon={<LinkOutlined />}
                onClick={() => {
                  let mapUrl;
                  if (apartment.latitude && apartment.longitude) {
                    mapUrl = `https://www.google.com/maps?q=${apartment.latitude},${apartment.longitude}`;
                  } else if (apartment.location) {
                    const defaultCoords = getDefaultCoordinates(apartment.location);
                    if (defaultCoords) {
                      mapUrl = `https://www.google.com/maps?q=${defaultCoords.latitude},${defaultCoords.longitude}`;
                    } else {
                      mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(apartment.location + ', Japan')}`;
                    }
                  } else {
                    mapUrl = 'https://www.google.com/maps';
                  }
                  window.open(mapUrl, '_blank');
                }}
                style={{ marginTop: '12px' }}
              >
                View on Google Maps
              </Button>
            </Space>
          </Card>

          {/* Cost Breakdown */}
          <Card title="Cost Breakdown" style={{ marginBottom: 24 }}>
            <div style={{ background: '#fafafa', padding: '16px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Monthly Rent:</Text>
                <Text strong>¥{apartment.rent.toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Maintenance Fee:</Text>
                <Text strong>¥{(apartment.maintenanceFee || 0).toLocaleString()}</Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Text strong>Monthly Total:</Text>
                <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                  ¥{(apartment.rent + (apartment.maintenanceFee || 0)).toLocaleString()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Initial Payment:</Text>
                <Text>¥{(apartment.deposit || 0).toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Key Money:</Text>
                <Text>¥{(apartment.keyMoney || 0).toLocaleString()}</Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text strong>Initial Cost:</Text>
                <Text strong style={{ color: '#52c41a', fontSize: '16px' }}>
                  ¥{((apartment.deposit || 0) + (apartment.keyMoney || 0)).toLocaleString()}
                </Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Contact Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <PhoneOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            Contact Agent for {apartment.title}
          </div>
        }
        open={contactModalVisible}
        onCancel={() => setContactModalVisible(false)}
        footer={null}
        width={600}
      >
        <Alert
          message="Property Information"
          description={
            <div>
              <Text strong>Property:</Text> {apartment.title}<br />
              <Text strong>Rent:</Text> ¥{apartment.rent.toLocaleString()}/month<br />
              <Text strong>Location:</Text> {apartment.location}<br />
              <Text strong>Size:</Text> {apartment.size} sqm ({apartment.layout})
            </div>
          }
          type="info"
          style={{ marginBottom: 24 }}
          showIcon
        />

        <Form
          form={contactForm}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
          <Form.Item
            name="name"
            label="Your Name"
            rules={[{ required: true, message: 'Please enter your name' }]}
          >
                <Input placeholder="Enter your full name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[{ required: true, message: 'Please enter your phone number' }]}
              >
                <Input placeholder="Enter your phone number" />
          </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input placeholder="Enter your email address" />
          </Form.Item>
          
          <Form.Item
            name="inquiryType"
            label="Inquiry Type"
            rules={[{ required: true, message: 'Please select inquiry type' }]}
          >
            <Select placeholder="Select inquiry type">
              <Option value="viewing">Schedule a Viewing</Option>
              <Option value="application">Submit Application</Option>
              <Option value="information">Request More Information</Option>
              <Option value="negotiation">Discuss Rent/Terms</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="message"
            label="Message"
            rules={[{ required: true, message: 'Please enter your message' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="Tell us about your requirements, preferred viewing times, or any questions you have about this property..."
            />
          </Form.Item>
          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setContactModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" icon={<MessageOutlined />}>
                Send Message
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PropertyDetailPage; 