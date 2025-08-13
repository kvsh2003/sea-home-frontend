import React, { useState, useEffect } from 'react';
import { Card, Tag, Space, Typography, Button, Row, Col, message } from 'antd';
import { Link } from 'react-router-dom';
import { 
  HomeOutlined, 
  UserOutlined, 
  CarOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  CarOutlined as TrainOutlined,
  HeartOutlined,
  HeartFilled,
  AreaChartOutlined
} from '@ant-design/icons';
import { Property } from '../types/Property';
import favoritesService from '../services/favoritesService';

const { Title, Text } = Typography;
const { Meta } = Card;

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    // Check if property is in favorites on component mount
    setIsFavorite(favoritesService.isFavorite(property.id));
  }, [property.id]);

  const handleFavoriteToggle = () => {
    if (isFavorite) {
      // Remove from favorites
      const success = favoritesService.removeFromFavorites(property.id);
      if (success) {
        setIsFavorite(false);
        message.success('Removed from favorites');
      } else {
        message.error('Failed to remove from favorites');
      }
    } else {
      // Add to favorites
      const success = favoritesService.addToFavorites(property);
      if (success) {
        setIsFavorite(true);
        message.success('Added to favorites');
      } else {
        message.error('Failed to add to favorites');
      }
    }
  };

  const getPropertyStatus = () => {
    // Determine if property is for rent or sale based on property type or other criteria
    return property.propertyType === 'apartment' ? 'FOR RENT' : 'FOR SALE';
  };

  const getPropertyStatusColor = () => {
    return getPropertyStatus() === 'FOR RENT' ? '#52c41a' : '#1890ff';
  };

  return (
    <Card
      hoverable
      className="property-card"
      style={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: 12,
        border: 'none',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        transition: 'all 0.3s ease'
      }}
      cover={
        <div style={{ height: 240, overflow: 'hidden', position: 'relative' }}>
          <img
            alt={property.title || 'Property'}
            src={property.images[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400'}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          
          {/* FEATURED Tag - Top Left */}
          <div style={{
            position: 'absolute',
            top: 12,
            left: 12,
            background: '#52c41a',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 'bold',
            textTransform: 'uppercase'
          }}>
            FEATURED
          </div>

          {/* FOR RENT/FOR SALE Tag - Top Right */}
          <div style={{
            position: 'absolute',
            top: 12,
            right: 12,
            background: '#333',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 'bold',
            textTransform: 'uppercase'
          }}>
            {getPropertyStatus()}
          </div>

          {/* Favorite Button */}
          <Button
            type="text"
            icon={isFavorite ? <HeartFilled /> : <HeartOutlined />}
            onClick={handleFavoriteToggle}
            style={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              borderRadius: '50%',
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isFavorite ? '#ff4d4f' : '#666',
              fontSize: '14px',
              zIndex: 1
            }}
          />
        </div>
      }
      styles={{
        body: {
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          padding: '20px',
          position: 'relative'
        }
      }}
    >
      {/* Property Title */}
      <Title level={4} style={{ 
        margin: '0 0 8px 0', 
        fontSize: '1.1rem',
        fontWeight: 'bold',
        color: '#333'
      }}>
        {property.title || 'Untitled Property'}
      </Title>

      {/* Price */}
      <Title level={3} style={{ 
        color: '#1890ff', 
        margin: '0 0 16px 0',
        fontSize: '1.4rem',
        fontWeight: 'bold'
      }}>
        ¥{property.price.toLocaleString()}
        {getPropertyStatus() === 'FOR RENT' && (
          <Text style={{ 
            fontSize: '0.9rem', 
            color: '#666',
            fontWeight: 'normal'
          }}>/mo</Text>
        )}
      </Title>

      {/* Property Details with Icons */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '20px',
        marginTop: 'auto'
      }}>
        <Space>
          <HomeOutlined style={{ color: '#666', fontSize: '16px' }} />
          <Text style={{ color: '#666', fontSize: '14px' }}>
            {property.bedrooms}
          </Text>
        </Space>
        
        <Space>
          <UserOutlined style={{ color: '#666', fontSize: '16px' }} />
          <Text style={{ color: '#666', fontSize: '14px' }}>
            {property.bathrooms || 1}
          </Text>
        </Space>
        
        <Space>
          <AreaChartOutlined style={{ color: '#666', fontSize: '16px' }} />
          <Text style={{ color: '#666', fontSize: '14px' }}>
            {property.size} {property.sizeUnit || 'Sq Ft'}
          </Text>
        </Space>
      </div>

      {/* View Details Button */}
      <div style={{ marginTop: '16px' }}>
        <Link to={`/property/${property.id}`}>
          <Button 
            type="primary" 
            style={{ 
              width: '100%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '8px'
            }}
          >
            View Details
          </Button>
        </Link>
      </div>
    </Card>
  );
};

export default PropertyCard; 