import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Typography, Input, Row, Col, Card, message, Empty, Spin, Select, Slider, Space, Tag, Button } from 'antd';
import apartmentService, { Apartment } from '../services/apartmentService';
import { Property, PropertyType } from '../types/Property';
import PropertyCard from '../components/PropertyCard';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;

const BuyNewHousePage: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [allHouses, setAllHouses] = useState<Property[]>([]);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<string | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minBedrooms, setMinBedrooms] = useState<number | undefined>(undefined);
  const isMobile = typeof window !== 'undefined' ? window.innerWidth <= 768 : false;

  const convertApiApartmentToHouse = (apiApartment: Apartment): Property => {
    // Reuse apartment data as "New House" entries. We coerce type to 'house' to show FOR SALE on cards.
    const property: Property = {
      id: apiApartment._id,
      title: apiApartment.title || 'New House',
      description: apiApartment.description || 'Newly listed property in Japan',
      price: apiApartment.rent, // Using rent as a placeholder price
      currency: 'JPY',
      location: apiApartment.location.split(',')[0] || 'Japan',
      city: apiApartment.location.split(',')[1]?.trim() || 'Tokyo',
      propertyType: 'house' as PropertyType,
      apartmentType: apiApartment.layout as any,
      bedrooms: parseInt(apiApartment.layout.match(/\d+/)?.[0] || '1'),
      bathrooms: 1,
      size: apiApartment.area,
      sizeUnit: 'sqm',
      images: apiApartment.images || [],
      amenities: apiApartment.furnished ? ['Furnished'] : [],
      availableFrom: new Date().toISOString().split('T')[0],
      isAvailable: apiApartment.status === 'active',
      isFurnished: apiApartment.furnished,
      hasParking: false,
      hasGarden: false,
      hasBalcony: false,
      isPetFriendly: apiApartment.petFriendly,
      isStudentFriendly: apiApartment.visaFriendly,
      distanceToStation: apiApartment.nearbyStations?.[0]?.walkingMinutes || 10,
      stationName: apiApartment.nearbyStations?.[0]?.name || 'Nearest Station',
      visaTypes: apiApartment.visaFriendly ? ['work', 'student'] : ['work'],
      contactInfo: { name: 'Sales Agent', email: 'sales@seahome.net', phone: '+1 (555) 123-4567' },
      createdAt: apiApartment.createdAt,
      updatedAt: apiApartment.updatedAt,
    };
    return property;
  };

  const fetchHouses = async () => {
    try {
      setLoading(true);
      const response = await apartmentService.getPublicApartments();
      if (response.success && response.data) {
        const properties = (response.data as Apartment[]).map(convertApiApartmentToHouse);
        setAllHouses(properties);
      } else {
        setAllHouses([]);
      }
    } catch (error) {
      console.error('Error fetching houses:', error);
      message.error(t('buyNewHouse.loading'));
      setAllHouses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHouses();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = allHouses.filter((p) =>
      [p.title, p.location, p.city, p.description]
        .filter(Boolean)
        .some((s) => (s as string).toLowerCase().includes(q))
    );
    if (city) {
      result = result.filter((p) => p.city.toLowerCase().includes(city.toLowerCase()) || p.location.toLowerCase().includes(city.toLowerCase()));
    }
    if (typeof maxPrice === 'number') {
      result = result.filter((p) => p.price <= maxPrice);
    }
    if (typeof minBedrooms === 'number') {
      result = result.filter((p) => (p.bedrooms || 0) >= minBedrooms);
    }
    return result;
  }, [allHouses, query, city, maxPrice, minBedrooms]);

  return (
    <React.Fragment>
      <div style={{ background: '#f8f9fa' }}>
      {/* Hero */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0ea5e9 0%, #7c3aed 100%)',
          color: 'white',
          padding: isMobile ? '60px 0 24px' : '100px 0 32px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div className="page-container">
          <Title style={{ color: 'white', marginBottom: 8 }}>
            {t('buyNewHouse.title')}
          </Title>
          <Paragraph style={{ color: 'rgba(255,255,255,0.9)', marginBottom: 24 }}>
            {t('buyNewHouse.subtitle')}
          </Paragraph>
          <Card style={{ borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={10}>
                <Input.Search
                  placeholder={t('buyNewHouse.searchPlaceholder')}
                  enterButton
                  size="large"
                  allowClear
                  onSearch={setQuery}
                  onChange={(e) => setQuery(e.target.value)}
                  value={query}
                />
              </Col>
              <Col xs={12} md={5}>
                <Select
                  placeholder={t('buyNewHouse.city')}
                  size="large"
                  allowClear
                  value={city}
                  onChange={setCity}
                  style={{ width: '100%' }}
                  options={[
                    { value: 'Tokyo', label: t('contact.locations.tokyo') },
                    { value: 'Osaka', label: t('contact.locations.osaka') },
                    { value: 'Kyoto', label: t('contact.locations.kyoto') },
                    { value: 'Yokohama', label: t('contact.locations.yokohama') },
                  ]}
                />
              </Col>
              <Col xs={12} md={5}>
                <Select
                  placeholder={t('buyNewHouse.minBeds')}
                  size="large"
                  allowClear
                  value={minBedrooms}
                  onChange={setMinBedrooms}
                  style={{ width: '100%' }}
                  options={[1,2,3,4].map(n => ({ value: n, label: `${n}+ BR` }))}
                />
              </Col>
              <Col xs={24} md={4}>
                <Select
                  placeholder={t('buyNewHouse.maxPrice')}
                  size="large"
                  allowClear
                  value={maxPrice}
                  onChange={setMaxPrice}
                  style={{ width: '100%' }}
                  options={[100000,150000,200000,300000,500000].map(v => ({ value: v, label: `¥${v.toLocaleString()}` }))}
                />
              </Col>
            </Row>
          </Card>
        </div>
      </div>

      {/* Results */}
      <div className="page-container" style={{ padding: '32px 0 60px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <Spin size="large" />
          </div>
        ) : filtered.length === 0 ? (
          <Card style={{ borderRadius: 16, textAlign: 'center', padding: 24 }}>
            <Empty description={t('buyNewHouse.noResults')} />
            <div style={{ marginTop: 16 }}>
              <Button type="primary" onClick={() => setQuery('Tokyo')}>
                {t('buyNewHouse.tryCity')}
              </Button>
            </div>
          </Card>
        ) : (
          <Row gutter={[24, 24]}>
            {filtered.map((property) => (
              <Col xs={24} sm={12} lg={8} key={property.id}>
                <PropertyCard property={property} />
              </Col>
            ))}
          </Row>
        )}
      </div>
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default BuyNewHousePage;


