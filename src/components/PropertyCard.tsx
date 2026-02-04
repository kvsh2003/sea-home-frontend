import React, { useMemo, useState, useEffect } from 'react';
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
import { useCurrency } from '../contexts/CurrencyContext';
import { normalizeImageUrl } from '../utils/imageUrl';

const { Title, Text } = Typography;
const { Meta } = Card;

interface PropertyCardProps {
  property: Property;
  compact?: boolean;
  featured?: boolean; // For Featured Properties section
  isApplied?: boolean; // Whether user has applied for this apartment
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, compact = false, featured = false, isApplied = false }) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const primaryImageUrl = useMemo(() => {
    const url = normalizeImageUrl(property.images?.[0]);
    return url ? String(url) : '';
  }, [property.images]);
  
  // Check if property is applied (either user applied or status is 'applied')
  const isPropertyApplied = isApplied || property.status === 'applied';
  // Check if property is sold
  const isPropertySold = property.status === 'sold';
  // Check if property should be disabled (applied or sold)
  const isPropertyDisabled = isPropertyApplied || isPropertySold;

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
      hoverable={!isPropertyDisabled}
      className="property-card"
      style={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: 12,
        border: 'none',
        boxShadow: isPropertyDisabled ? '0 4px 20px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        backgroundColor: isPropertySold ? '#8b0000' : isPropertyApplied ? '#2c2c2c' : '#ffffff',
        opacity: isPropertyDisabled ? 0.85 : 1,
        position: 'relative'
      }}
      cover={
        <div style={{ height: compact ? 140 : 180, overflow: 'hidden', position: 'relative' }}>
          {!!primaryImageUrl && !imageFailed ? (
            <img
              alt={property.title || 'Property'}
              src={primaryImageUrl}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                filter: isPropertySold ? 'grayscale(100%) brightness(0.5)' : 'none'
              }}
              onError={() => {
                // Do not swap to any mock/placeholder image; just hide the image area.
                setImageFailed(true);
              }}
            />
          ) : (
            // No mock images: keep a clean, solid background when there's no real image.
            <div
              aria-hidden="true"
              style={{
                width: '100%',
                height: '100%',
                background: isPropertySold ? '#1f2937' : '#f3f4f6'
              }}
            />
          )}
          
          {/* SOLD Overlay - Big text in the middle */}
          {isPropertySold && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'rgba(255, 0, 0, 0.9)',
              color: 'white',
              padding: compact ? '12px 24px' : '16px 32px',
              borderRadius: '8px',
              fontSize: compact ? '24px' : '32px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '4px',
              zIndex: 10,
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
              border: '3px solid white'
            }}>
              {translate('propertyCard.sold', 'SOLD')}
            </div>
          )}
          
          {/* Status Tag - Top Left (shows property status: applied, sold, rejected) */}
          {(property.status && property.status !== 'active') && (
            <div style={{
              position: 'absolute',
              top: compact ? 6 : 8,
              left: compact ? 6 : 8,
              background: property.status === 'applied' ? '#1890ff' : property.status === 'sold' ? '#722ed1' : '#ff4d4f',
              color: 'white',
              padding: compact ? '2px 5px' : '3px 6px',
              borderRadius: '4px',
              fontSize: compact ? '9px' : '10px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              zIndex: 2
            }}>
              {property.status === 'applied' ? translate('propertyCard.applied', 'Applied') :
               property.status === 'sold' ? translate('propertyCard.sold', 'Sold') :
               property.status === 'rejected' ? translate('propertyCard.rejected', 'Rejected') : ''}
            </div>
          )}
          {/* APPLIED Tag - Top Left (if user has applied but property status is active) */}
          {isApplied && (!property.status || property.status === 'active') && (
            <div style={{
              position: 'absolute',
              top: compact ? 6 : 8,
              left: compact ? 6 : 8,
              background: '#1890ff',
              color: 'white',
              padding: compact ? '2px 5px' : '3px 6px',
              borderRadius: '4px',
              fontSize: compact ? '9px' : '10px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              zIndex: 2
            }}>
              {translate('propertyCard.applied', 'Applied')}
            </div>
          )}

          {/* FEATURED Tag - Top Left (if not applied and status is active) */}
          {!isPropertyApplied && (!property.status || property.status === 'active') && (
            <div style={{
              position: 'absolute',
              top: compact ? 6 : 8,
              left: compact ? 6 : 8,
              background: '#52c41a',
              color: 'white',
              padding: compact ? '2px 5px' : '3px 6px',
              borderRadius: '4px',
              fontSize: compact ? '9px' : '10px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              zIndex: 2
            }}>
              {translate('propertyCard.featured', 'Featured')}
            </div>
          )}

          {/* FOR RENT/FOR SALE Tag - Below FEATURED */}
          <div style={{
            position: 'absolute',
            top: compact ? 24 : 30,
            left: compact ? 6 : 8,
            background: '#dc2626',
            color: 'white',
            padding: compact ? '2px 5px' : '3px 6px',
            borderRadius: '4px',
            fontSize: compact ? '9px' : '10px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            zIndex: 2
          }}>
            {getPropertyStatus()}
          </div>

          {/* Property Type Label - Bottom Left */}
          <div style={{
            position: 'absolute',
            bottom: compact ? 6 : 8,
            left: compact ? 6 : 8,
            background: 'rgba(255,255,255,0.9)',
            color: '#333',
            padding: compact ? '2px 5px' : '3px 6px',
            borderRadius: '4px',
            fontSize: compact ? '9px' : '10px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            zIndex: 2
          }}>
            {getPropertyType()}
          </div>

          {/* Action Icons - Top Right */}
          <div style={{
            position: 'absolute',
            top: compact ? 6 : 8,
            right: compact ? 6 : 8,
            display: 'flex',
            gap: compact ? '4px' : '6px',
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
                width: compact ? 24 : 28,
                height: compact ? 24 : 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isFavorite ? '#ff4d4f' : '#666',
                fontSize: compact ? '11px' : '12px'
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
                  width: compact ? 24 : 28,
                  height: compact ? 24 : 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#666',
                  fontSize: compact ? '11px' : '12px'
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
                width: compact ? 24 : 28,
                height: compact ? 24 : 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#666',
                fontSize: compact ? '11px' : '12px'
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
          padding: compact ? '12px' : '16px',
          position: 'relative'
        }
      }}
    >
      {/* Property Title */}
      <Title level={4} style={{ 
        margin: '0 0 6px 0', 
        fontSize: compact ? '0.9rem' : '1rem',
        fontWeight: 'bold',
        color: isPropertyDisabled ? '#ffffff' : '#333',
        lineHeight: '1.3'
      }}>
        {property.title || translate('propertyCard.untitledProperty', 'Untitled Property')}
      </Title>

      {/* Address/Location */}
      <Text style={{ 
        color: isPropertyDisabled ? '#cccccc' : '#666', 
        fontSize: compact ? '11px' : '12px',
        marginBottom: compact ? '8px' : '12px',
        display: 'block'
      }}>
        {getCleanAddress()}
      </Text>

      {/* Property Details with Icons */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: compact ? '12px' : '16px',
        marginBottom: compact ? '8px' : '12px',
        flexWrap: 'wrap'
      }}>
        <Space>
          <HomeOutlined style={{ color: isPropertyDisabled ? '#cccccc' : '#666', fontSize: compact ? '12px' : '14px' }} />
          <Text style={{ color: isPropertyDisabled ? '#cccccc' : '#666', fontSize: compact ? '11px' : '12px', fontWeight: '500' }}>
            {property.bedrooms || 1}
          </Text>
        </Space>
        
        <Space>
          <UserOutlined style={{ color: isPropertyDisabled ? '#cccccc' : '#666', fontSize: compact ? '12px' : '14px' }} />
          <Text style={{ color: isPropertyDisabled ? '#cccccc' : '#666', fontSize: compact ? '11px' : '12px', fontWeight: '500' }}>
            {property.bathrooms || 1}
          </Text>
        </Space>
        
        <Space>
          <AreaChartOutlined style={{ color: isPropertyDisabled ? '#cccccc' : '#666', fontSize: compact ? '12px' : '14px' }} />
          <Text style={{ color: isPropertyDisabled ? '#cccccc' : '#666', fontSize: compact ? '11px' : '12px', fontWeight: '500' }}>
            {property.size || 0} {property.sizeUnit || 'sq m'}
          </Text>
        </Space>
        
        {/* Property Layout */}
        {(property.apartmentType || (property as any).layout) && (
          <Tag 
            color={isPropertyDisabled ? 'default' : 'blue'}
            style={{ 
              margin: 0,
              fontSize: compact ? '11px' : '12px',
              padding: compact ? '2px 6px' : '2px 8px',
              border: isPropertyDisabled ? '1px solid #cccccc' : undefined
            }}
          >
            {translate('propertyCard.layout', 'Layout')}: {property.apartmentType || (property as any).layout || 'N/A'}
          </Tag>
        )}
      </div>

      {/* Separator Line */}
      <Divider style={{ margin: compact ? '8px 0' : '12px 0' }} />

      {/* Agent and Price Section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: 'auto'
      }}>
        {/* Agent Information */}
        <div style={{ display: 'flex', alignItems: 'center', gap: compact ? '4px' : '6px' }}>
          <Avatar 
            size={compact ? 24 : 28} 
            icon={<AgentOutlined />}
            style={{ backgroundColor: '#dc2626' }}
          />
          <div>
            <Text style={{ 
              fontSize: compact ? '11px' : '12px', 
              fontWeight: '500',
              color: isPropertyDisabled ? '#ffffff' : '#333',
              display: 'block'
            }}>
              {translate('propertyCard.seahomeAgent', 'SeaHome Agent')}
            </Text>
            <Text style={{ 
              fontSize: compact ? '10px' : '11px', 
              color: isPropertyDisabled ? '#cccccc' : '#666',
              display: 'block'
            }}>
              {translate('propertyCard.professional', 'Professional')}
            </Text>
          </div>
        </div>

        {/* Price */}
        <div style={{ textAlign: 'right' }}>
          <Title level={3} style={{ 
            color: '#dc2626', 
            margin: '0',
            fontSize: compact ? '1rem' : '1.1rem',
            fontWeight: 'bold'
          }}>
            {formatPrice(property.price)}
          </Title>
          <Text style={{ 
            fontSize: compact ? '10px' : '11px', 
            color: '#666',
            display: 'block'
          }}>
            {getPropertyStatus() === translate('propertyCard.forRent', 'For Rent') 
              ? translate('propertyCard.perMonth', 'per month') 
              : translate('propertyCard.perSqft', 'per sqft')}
          </Text>
                 </div>
       </div>

       {/* Action Buttons */}
       <div style={{ 
         marginTop: compact ? '8px' : '12px',
         display: 'flex',
         gap: compact ? '8px' : '10px',
         justifyContent: 'center',
         flexWrap: 'wrap'
       }}>
         <Link to={`/property/${property.id}`}>
           <Button 
             type={featured ? "default" : "primary"}
             style={{ 
               width: featured ? 'auto' : '100%',
               background: featured ? '#ffffff' : (isPropertyDisabled ? '#1890ff' : 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)'),
               color: featured ? '#000000' : '#ffffff',
               border: featured ? '1px solid #dc2626' : 'none',
               borderRadius: '6px',
               height: featured ? (compact ? '28px' : '30px') : (compact ? '32px' : '36px'),
               fontSize: compact ? '12px' : '13px',
               fontWeight: '500',
               padding: featured ? '0 16px' : undefined,
               boxShadow: featured ? '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)' : 'none'
             }}
           >
             {translate('propertyCard.viewDetails', 'View Details')}
           </Button>
         </Link>
         {!isPropertyDisabled && (
           <Link to={`/application-form?propertyId=${property.id}`}>
             <Button 
               type={featured ? "default" : "primary"}
               style={{ 
                 width: featured ? 'auto' : '100%',
                 background: featured ? 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)' : 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                 color: '#ffffff',
                 border: featured ? 'none' : 'none',
                 borderRadius: '6px',
                 height: featured ? (compact ? '28px' : '30px') : (compact ? '32px' : '36px'),
                 fontSize: compact ? '12px' : '13px',
                 fontWeight: '500',
                 padding: featured ? '0 16px' : undefined,
                 boxShadow: featured ? '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)' : 'none'
               }}
             >
               {translate('propertyCard.applyNow', 'Apply Now')}
             </Button>
           </Link>
         )}
       </div>
     </Card>
  );
};

export default PropertyCard; 