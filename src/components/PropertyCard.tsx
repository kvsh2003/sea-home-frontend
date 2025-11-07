import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Tag, Space, Typography, Button, Row, Col, message, Avatar, Divider, Dropdown, Menu } from 'antd';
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
  AreaChartOutlined,
  ShareAltOutlined,
  MoreOutlined,
  UserOutlined as AgentOutlined,
  CopyOutlined,
  FacebookOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  WhatsAppOutlined
} from '@ant-design/icons';
import { Property } from '../types/Property';
import favoritesService from '../services/favoritesService';

const { Title, Text } = Typography;
const { Meta } = Card;

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { t } = useTranslation();
  const [isFavorite, setIsFavorite] = useState(false);

  // Helper function to handle missing translations
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  };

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
        message.success(translate('propertyCard.removedFromFavorites', 'Removed from favorites'));
      } else {
        message.error(translate('propertyCard.failedToRemove', 'Failed to remove from favorites'));
      }
    } else {
      // Add to favorites
      const success = favoritesService.addToFavorites(property);
      if (success) {
        setIsFavorite(true);
        message.success(translate('propertyCard.addedToFavorites', 'Added to favorites'));
      } else {
        message.error(translate('propertyCard.failedToAdd', 'Failed to add to favorites'));
      }
    }
  };

  const handleShare = (type: string) => {
    const propertyUrl = `${window.location.origin}/property/${property.id}`;
    const shareTextTemplate = translate('propertyCard.checkOutProperty', 'Check out this property: {{title}} - ¥{{price}} in {{location}}');
    const shareText = shareTextTemplate
      .replace('{{title}}', property.title || 'Property')
      .replace('{{price}}', property.price.toLocaleString())
      .replace('{{location}}', getCleanAddress());
    
    switch (type) {
      case 'copy':
        navigator.clipboard.writeText(`${shareText}\n\n${propertyUrl}`).then(() => {
          message.success(translate('propertyCard.linkCopied', 'Link copied to clipboard'));
        }).catch(() => {
          message.error(translate('propertyCard.failedToCopy', 'Failed to copy link'));
        });
        break;
        
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(propertyUrl)}&quote=${encodeURIComponent(shareText)}`, '_blank');
        break;
        
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(propertyUrl)}`, '_blank');
        break;
        
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(propertyUrl)}`, '_blank');
        break;
        
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${propertyUrl}`)}`, '_blank');
        break;
        
      case 'native':
        if (navigator.share) {
          navigator.share({
            title: property.title,
            text: shareText,
            url: propertyUrl
          }).catch((error) => {
            console.log('Error sharing:', error);
            message.info(translate('propertyCard.sharingCancelled', 'Sharing cancelled'));
          });
        } else {
          // Fallback to copy link
          navigator.clipboard.writeText(`${shareText}\n\n${propertyUrl}`).then(() => {
            message.success(translate('propertyCard.linkCopied', 'Link copied to clipboard'));
          }).catch(() => {
            message.error(translate('propertyCard.failedToCopy', 'Failed to copy link'));
          });
        }
        break;
        
      default:
        break;
    }
  };

  const shareMenu = {
    items: [
      {
        key: 'native',
        icon: <ShareAltOutlined />,
        label: translate('propertyCard.shareVia', 'Share via...'),
        onClick: () => handleShare('native')
      },
      {
        type: 'divider' as const
      },
      {
        key: 'copy',
        icon: <CopyOutlined />,
        label: translate('propertyCard.copyLink', 'Copy Link'),
        onClick: () => handleShare('copy')
      },
      {
        key: 'facebook',
        icon: <FacebookOutlined />,
        label: translate('propertyCard.shareOnFacebook', 'Share on Facebook'),
        onClick: () => handleShare('facebook')
      },
      {
        key: 'twitter',
        icon: <TwitterOutlined />,
        label: translate('propertyCard.shareOnTwitter', 'Share on Twitter'),
        onClick: () => handleShare('twitter')
      },
      {
        key: 'linkedin',
        icon: <LinkedinOutlined />,
        label: translate('propertyCard.shareOnLinkedIn', 'Share on LinkedIn'),
        onClick: () => handleShare('linkedin')
      },
      {
        key: 'whatsapp',
        icon: <WhatsAppOutlined />,
        label: translate('propertyCard.shareOnWhatsApp', 'Share on WhatsApp'),
        onClick: () => handleShare('whatsapp')
      }
    ]
  };

  const getPropertyStatus = () => {
    // Determine if property is for rent or sale based on property type or other criteria
    return property.propertyType === 'apartment' 
      ? translate('propertyCard.forRent', 'For Rent') 
      : translate('propertyCard.forSale', 'For Sale');
  };

  const getPropertyType = () => {
    return property.propertyType?.toUpperCase() || 'APARTMENT';
  };

  // Function to clean and format address
  const getCleanAddress = () => {
    const location = property.location || '';
    const city = property.city || '';
    
    // If both location and city exist, combine them
    if (location && city) {
      return `${location}, ${city}`;
    }
    // If only location exists, use it
    if (location) {
      return location;
    }
    // If only city exists, use it
    if (city) {
      return city;
    }
    // Fallback
    return translate('propertyCard.locationTBD', 'Location TBD');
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
            textTransform: 'uppercase',
            zIndex: 2
          }}>
            {translate('propertyCard.featured', 'Featured')}
          </div>

          {/* FOR RENT/FOR SALE Tag - Below FEATURED */}
          <div style={{
            position: 'absolute',
            top: 40,
            left: 12,
            background: '#1890ff',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            zIndex: 2
          }}>
            {getPropertyStatus()}
          </div>

          {/* Property Type Label - Bottom Left */}
          <div style={{
            position: 'absolute',
            bottom: 12,
            left: 12,
            background: 'rgba(255,255,255,0.9)',
            color: '#333',
            padding: '4px 8px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            zIndex: 2
          }}>
            {getPropertyType()}
          </div>

          {/* Action Icons - Top Right */}
          <div style={{
            position: 'absolute',
            top: 12,
            right: 12,
            display: 'flex',
            gap: '8px',
            zIndex: 2
          }}>
            <Button
              type="text"
              icon={<HeartOutlined />}
              onClick={handleFavoriteToggle}
              style={{
                background: 'rgba(255,255,255,0.9)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isFavorite ? '#ff4d4f' : '#666',
                fontSize: '14px'
              }}
            />
            <Dropdown menu={shareMenu} trigger={['click']}>
              <Button
                type="text"
                icon={<ShareAltOutlined />}
                style={{
                  background: 'rgba(255,255,255,0.9)',
                  border: 'none',
                  borderRadius: '50%',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#666',
                  fontSize: '14px'
                }}
              />
            </Dropdown>
            <Button
              type="text"
              icon={<MoreOutlined />}
              style={{
                background: 'rgba(255,255,255,0.9)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#666',
                fontSize: '14px'
              }}
            />
          </div>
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
        color: '#333',
        lineHeight: '1.3'
      }}>
        {property.title || translate('propertyCard.untitledProperty', 'Untitled Property')}
      </Title>

      {/* Address/Location */}
      <Text style={{ 
        color: '#666', 
        fontSize: '14px',
        marginBottom: '16px',
        display: 'block'
      }}>
        {getCleanAddress()}
      </Text>

      {/* Property Details with Icons */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '24px',
        marginBottom: '16px'
      }}>
        <Space>
          <HomeOutlined style={{ color: '#666', fontSize: '16px' }} />
          <Text style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>
            {property.bedrooms || 1}
          </Text>
        </Space>
        
        <Space>
          <UserOutlined style={{ color: '#666', fontSize: '16px' }} />
          <Text style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>
            {property.bathrooms || 1}
          </Text>
        </Space>
        
        <Space>
          <AreaChartOutlined style={{ color: '#666', fontSize: '16px' }} />
          <Text style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>
            {property.size || 0} {property.sizeUnit || 'sq m'}
          </Text>
        </Space>
      </div>

      {/* Separator Line */}
      <Divider style={{ margin: '16px 0' }} />

      {/* Agent and Price Section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: 'auto'
      }}>
        {/* Agent Information */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Avatar 
            size={32} 
            icon={<AgentOutlined />}
            style={{ backgroundColor: '#1890ff' }}
          />
          <div>
            <Text style={{ 
              fontSize: '14px', 
              fontWeight: '500',
              color: '#333',
              display: 'block'
            }}>
              {translate('propertyCard.seahomeAgent', 'SeaHome Agent')}
            </Text>
            <Text style={{ 
              fontSize: '12px', 
              color: '#666',
              display: 'block'
            }}>
              {translate('propertyCard.professional', 'Professional')}
            </Text>
          </div>
        </div>

        {/* Price */}
        <div style={{ textAlign: 'right' }}>
          <Title level={3} style={{ 
            color: '#1890ff', 
            margin: '0',
            fontSize: '1.3rem',
            fontWeight: 'bold'
          }}>
            ¥{property.price.toLocaleString()}
          </Title>
          <Text style={{ 
            fontSize: '12px', 
            color: '#666',
            display: 'block'
          }}>
            {getPropertyStatus() === translate('propertyCard.forRent', 'For Rent') 
              ? translate('propertyCard.perMonth', 'per month') 
              : translate('propertyCard.perSqft', 'per sqft')}
          </Text>
                 </div>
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
               borderRadius: '8px',
               height: '40px',
               fontSize: '14px',
               fontWeight: '500'
             }}
           >
             {translate('propertyCard.viewDetails', 'View Details')}
           </Button>
         </Link>
       </div>
     </Card>
  );
};

export default PropertyCard; 