import React, { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Tag, Space, Typography, Button, Row, Col, message, Avatar, Divider, Dropdown, Menu } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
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
import { Property } from '../../types/Property';
import { getCountryConfig } from '../../config/countries';
import favoritesService from '../../services/favoritesService';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useAuth } from '../../contexts/AuthContext';
import { normalizeImageUrl } from '../../utils/imageUrl';

const { Title, Text } = Typography;
const { Meta } = Card;

interface PropertyCardProps {
  property: Property;
  compact?: boolean;
  featured?: boolean; // For Featured Properties section
  isApplied?: boolean; // Whether user has applied for this apartment
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, compact = false, featured = false, isApplied = false }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const isCompanyOrAdmin = Boolean(user && (user.role === 'company' || (user.role as string) === 'company_agent' || user.role === 'admin'));
  const { formatPrice } = useCurrency();
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const primaryImageUrl = useMemo(() => {
    const url = normalizeImageUrl(property.images?.[0]);
    return url ? String(url) : '';
  }, [property.images]);
  
  const unitsListEarly: any[] = Array.isArray((property as any).units) ? (property as any).units : [];
  const allUnitsSold =
    unitsListEarly.length > 0 &&
    unitsListEarly.every((u) => u.status === 'sold' || u.status === 'rented');
  // Check if property is applied (either user applied or status is 'applied')
  const isPropertyApplied = isApplied || property.status === 'applied';
  // Check if property is sold (either whole listing or all units sold)
  const isPropertySold = property.status === 'sold' || allUnitsSold;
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

  const isJa = i18n.language?.startsWith('ja');
  const pAny = property as any;
  const countryInfo = getCountryConfig(pAny.countryCode || 'JP');
  const isBookingStatus = pAny.status === 'booking';
  const isCardDisabled = isPropertyDisabled || isBookingStatus;
  const currencyCode = pAny.currency || 'JPY';
  const currencyPrefix = currencyCode === 'JPY' ? '¥' : `${currencyCode} `;

  // Multi-unit building summary (when a building lists multiple rooms/units)
  const unitsList: any[] = unitsListEarly;
  const availableUnits = unitsList.filter((u) => !u.status || u.status === 'active');
  const availableUnitsCount = availableUnits.length;
  const priceSourceUnits = availableUnits.length > 0 ? availableUnits : unitsList;
  const unitRents = priceSourceUnits.map((u) => Number(u.rent)).filter((n) => n > 0);
  const minUnitRent = unitRents.length > 0 ? Math.min(...unitRents) : Number(property.price || 0);
  const maxUnitRent = unitRents.length > 0 ? Math.max(...unitRents) : Number(property.price || 0);
  const formattedPriceDisplay =
    unitsList.length > 0 && unitRents.length > 0 && minUnitRent !== maxUnitRent
      ? `${currencyPrefix}${minUnitRent.toLocaleString()} – ${currencyPrefix}${maxUnitRent.toLocaleString()}`
      : `${currencyPrefix}${Number(minUnitRent || property.price || 0).toLocaleString()}`;
  const distinctUnitLayouts = Array.from(
    new Set(unitsList.map((u) => String(u.layout || '').trim()).filter(Boolean))
  );
  const listingPurposeRaw = pAny.listingPurpose || (property.propertyType === 'apartment' ? 'rent' : 'sale');
  const purposeLabel =
    listingPurposeRaw === 'short_stay'
      ? (isJa ? '短期滞在' : 'SHORT STAY')
      : listingPurposeRaw === 'sale'
      ? (isJa ? '売買' : 'FOR SALE')
      : listingPurposeRaw === 'share'
      ? (isJa ? 'シェア' : 'SHARE')
      : listingPurposeRaw === 'commercial'
      ? (isJa ? '商業' : 'COMMERCIAL')
      : (isJa ? '賃貸' : 'FOR RENT');
  const billingLabel =
    listingPurposeRaw === 'sale'
      ? ''
      : `/ ${isJa ? '月' : (pAny.billingPeriod || 'month')}`;
  const fullLocationLine = [
    property.location,
    property.city,
    pAny.region,
    pAny.postalCode,
  ]
    .filter((v, i, arr) => Boolean(v) && arr.indexOf(v) === i)
    .join(', ') || getCleanAddress();

  const amenityBadges = [
    pAny.furnished ? 'Furnished' : null,
    pAny.visaFriendly ? 'Visa Friendly' : null,
    pAny.petFriendly ? 'Pet Friendly' : null,
    pAny.noGuarantor ? 'No Guarantor' : null,
  ].filter(Boolean) as string[];

  const agentDisplayName = pAny.company?.name || pAny.propertyOwnerCompany || pAny.agentName || translate('propertyCard.seahomeAgent', 'SeaHome Agent');
  const companyLogoUrl = pAny.company?.logo || pAny.company?.companyLogo || pAny.company?.avatar || pAny.companyLogo || '';

  return (
    <div
      className="property-card"
      style={{
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 24,
        background: '#f7f7f7',
        border: '1px solid #ececec',
        padding: compact ? 10 : 14,
        opacity: isCardDisabled ? 0.72 : 1,
        cursor: isBookingStatus ? 'not-allowed' : undefined,
        position: 'relative',
      }}
    >
      {/* Inset Rounded Image Container (SOLTERA Style) */}
      <div
        style={{
          height: compact ? 164 : 210,
          borderRadius: 18,
          overflow: 'hidden',
          position: 'relative',
          background: '#eaeaea',
        }}
      >
        {!!primaryImageUrl && !imageFailed ? (
          <img
            alt={property.title || 'Property'}
            src={primaryImageUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              filter: isPropertySold ? 'grayscale(100%) brightness(0.65)' : 'none',
            }}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{
              width: '100%',
              height: '100%',
              background: '#e5e7eb',
            }}
          />
        )}

        {/* Top-Left Monochrome Pill Badges */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            right: 92,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
            zIndex: 2,
          }}
        >
          {companyLogoUrl && (
            <span
              title={agentDisplayName}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: 'rgba(255,255,255,0.95)',
                color: '#111111',
                padding: '3px 9px 3px 3px',
                borderRadius: 999,
                fontSize: 10.5,
                fontWeight: 600,
                boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
              }}
            >
              <img
                src={companyLogoUrl}
                alt={agentDisplayName}
                style={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover', display: 'block' }}
              />
              <span style={{ maxWidth: 90, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {agentDisplayName}
              </span>
            </span>
          )}
          <span
            style={{
              background: '#0b0b0b',
              color: '#ffffff',
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 10.5,
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              lineHeight: 1.2,
            }}
          >
            {isBookingStatus ? 'BOOKING' : isPropertySold ? 'SOLD' : isPropertyApplied ? 'APPLIED' : purposeLabel}
          </span>
          <span
            style={{
              background: 'rgba(255,255,255,0.92)',
              color: '#111111',
              padding: '5px 10px',
              borderRadius: 999,
              fontSize: 10.5,
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              lineHeight: 1.2,
            }}
          >
            {getPropertyType()}
          </span>
          {unitsList.length > 0 && (
            <span
              style={{
                background: availableUnitsCount > 0 ? '#111827' : '#6b7280',
                color: '#ffffff',
                padding: '5px 10px',
                borderRadius: 999,
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.03em',
                lineHeight: 1.2,
              }}
            >
              {availableUnitsCount > 0
                ? `${availableUnitsCount} Unit${availableUnitsCount === 1 ? '' : 's'} Available`
                : `${unitsList.length} Units`}
            </span>
          )}
        </div>

        {/* Top-Right Monochrome Circular Actions */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            display: 'flex',
            gap: 6,
            zIndex: 2,
          }}
        >
          <Button
            type="text"
            className="sol-card-icon-btn"
            aria-label="Save favourite"
            icon={isFavorite ? <HeartFilled /> : <HeartOutlined />}
            onClick={handleFavoriteToggle}
            style={{
              background: isFavorite ? '#0b0b0b' : 'rgba(255,255,255,0.92)',
              border: 'none',
              borderRadius: '50%',
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isFavorite ? '#ffffff' : '#111111',
              fontSize: 14,
              transition: 'all 0.2s ease',
            }}
          />
          <Dropdown menu={shareMenu} trigger={['click']}>
            <Button
              type="text"
              className="sol-card-icon-btn"
              aria-label="Share property"
              icon={<ShareAltOutlined />}
              style={{
                background: 'rgba(255,255,255,0.92)',
                border: 'none',
                borderRadius: '50%',
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#111111',
                fontSize: 14,
                transition: 'all 0.2s ease',
              }}
            />
          </Dropdown>
        </div>
      </div>

      {/* Card Content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: compact ? '14px 6px 4px' : '18px 8px 6px',
          gap: 10,
        }}
      >
        {/* Title & Location */}
        <div>
          <h3
            style={{
              margin: 0,
              fontSize: compact ? 17 : 20,
              fontWeight: 600,
              color: '#0b0b0b',
              lineHeight: 1.25,
              letterSpacing: '-0.02em',
            }}
          >
            {property.title || translate('propertyCard.untitledProperty', 'Untitled Property')}
          </h3>
          <div
            style={{
              marginTop: 5,
              fontSize: 12.5,
              color: '#525252',
              lineHeight: 1.45,
            }}
          >
            <strong>Location:</strong> {fullLocationLine} • {countryInfo.flag} {countryInfo.name}
          </div>
        </div>

        {/* Clean 2-Line Description */}
        {property.description && (
          <p
            style={{
              margin: 0,
              fontSize: 12.5,
              color: '#737373',
              lineHeight: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            <strong style={{ color: '#404040' }}>Details:</strong> {property.description}
          </p>
        )}

        {/* Monochrome Specs Row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: '#404040',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              fontWeight: 500,
            }}
          >
            <HomeOutlined style={{ fontSize: 12, color: '#111111' }} />
            <span><strong>{isJa ? '寝室:' : 'Bedrooms:'}</strong> {property.bedrooms || 0}</span>
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              fontWeight: 500,
            }}
          >
            <UserOutlined style={{ fontSize: 12, color: '#111111' }} />
            <span><strong>{isJa ? 'バスルーム:' : 'Bathrooms:'}</strong> {property.bathrooms || 1}</span>
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              fontWeight: 500,
            }}
          >
            <AreaChartOutlined style={{ fontSize: 12, color: '#111111' }} />
            <span><strong>{isJa ? '面積:' : 'Area:'}</strong> {property.size || 0} {pAny.areaUnit || property.sizeUnit || 'sqm'}</span>
          </span>
          {(property.apartmentType || pAny.layout) && (
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: '#ffffff',
                border: '1px solid #e5e5e5',
                fontWeight: 500,
                color: '#111111',
              }}
            >
              <strong>{isJa ? '間取り:' : 'Layout:'}</strong>{' '}
              {distinctUnitLayouts.length > 0 ? distinctUnitLayouts.join(' · ') : (property.apartmentType || pAny.layout)}
            </span>
          )}
        </div>

        {/* Optional Amenity Pills */}
        {amenityBadges.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {amenityBadges.map((badge) => (
              <span
                key={badge}
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: '#525252',
                  background: '#efefef',
                  padding: '3px 9px',
                  borderRadius: 999,
                }}
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        {/* Price & Agent Row */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid #e8e8e8',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div>
            <div
              style={{
                fontSize: compact ? 18 : 20,
                fontWeight: 700,
                color: '#0b0b0b',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              {formattedPriceDisplay}
              {billingLabel && (
                <span style={{ fontSize: 12, fontWeight: 500, color: '#737373', marginLeft: 4 }}>
                  {billingLabel}
                </span>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 10px 3px 4px',
              borderRadius: 999,
              background: '#f5f5f5',
              border: '1px solid #e5e5e5',
            }}
          >
            <Avatar
              size={24}
              src={companyLogoUrl || undefined}
              icon={!companyLogoUrl ? <AgentOutlined /> : undefined}
              style={{ backgroundColor: '#111111', color: '#ffffff', flexShrink: 0 }}
            />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#111111', maxWidth: 110, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {agentDisplayName}
            </span>
          </div>
        </div>

        {/* SOLTERA Pill Action Buttons */}
        <div
          style={{
            marginTop: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          {isBookingStatus ? (
            <button
              type="button"
              disabled
              style={{
                height: 40,
                padding: '0 18px',
                borderRadius: 999,
                background: '#e5e5e5',
                color: '#737373',
                border: '1px solid #d4d4d4',
                fontSize: 13.5,
                fontWeight: 500,
                cursor: 'not-allowed',
              }}
            >
              Booking — Disabled
            </button>
          ) : (
            <>
              <Link to={`/property/${property.id}`} style={{ textDecoration: 'none' }}>
                <button
                  type="button"
                  className="sol-pill-btn"
                  style={{
                    height: 40,
                    padding: '4px 5px 4px 18px',
                    fontSize: 13.5,
                  }}
                >
                  <span>{translate('propertyCard.viewDetails', 'View Details')}</span>
                  <span className="sol-arrow-circle" style={{ width: 30, height: 30, fontSize: 13 }}>
                    →
                  </span>
                </button>
              </Link>

              {!isPropertyDisabled && (
                <button
                  type="button"
                  disabled={isCompanyOrAdmin}
                  title={isCompanyOrAdmin ? 'Available for User accounts only' : undefined}
                  onClick={() => {
                    if (isCompanyOrAdmin) return;
                    if (!isAuthenticated) {
                      message.info(translate('propertyCard.loginToApply', 'Please sign in to apply for this property'));
                      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
                      return;
                    }
                    navigate(`/application-form?apartmentId=${property.id}`);
                  }}
                  style={{
                    height: 40,
                    padding: '0 18px',
                    borderRadius: 999,
                    background: isCompanyOrAdmin ? '#f3f4f6' : '#ffffff',
                    color: isCompanyOrAdmin ? '#9ca3af' : '#0b0b0b',
                    border: '1px solid #d4d4d4',
                    fontSize: 13.5,
                    fontWeight: 500,
                    cursor: isCompanyOrAdmin ? 'not-allowed' : 'pointer',
                    opacity: isCompanyOrAdmin ? 0.65 : 1,
                    transition: 'background 0.2s ease, border-color 0.2s ease',
                  }}
                >
                  {translate('propertyCard.applyNow', 'Apply Now')}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;