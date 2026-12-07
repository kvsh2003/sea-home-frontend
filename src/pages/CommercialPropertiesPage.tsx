import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Select, 
  InputNumber, 
  Checkbox, 
  Button,
  Space,
  Divider,
  Empty,
  message,
  Spin,
  Input
} from 'antd';
import { FilterOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import PropertyCard from '../components/PropertyCard';
import Footer from '../components/Footer';
import { SearchFilters, ApartmentType, Property, PropertyType, VisaType } from '../types/Property';
import apartmentService, { Apartment } from '../services/apartmentService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;
const { Option } = Select;

const CommercialPropertiesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [filters, setFilters] = useState<SearchFilters>({});
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortOrder, setSortOrder] = useState<string>('newest');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [appliedApartmentIds, setAppliedApartmentIds] = useState<Set<string>>(new Set());
  const [commercialTypeFilter, setCommercialTypeFilter] = useState<string | undefined>(undefined);

  // Helper function to handle missing translations
  const translate = useCallback((key: string, fallback: string): string => {
    const result = t(key);
    if (!result || result === key) return fallback;
    return result;
  }, [t]);

  // Function to convert API apartment to Property format
  const convertApiApartmentToProperty = useCallback((apiApartment: Apartment): Property => {
    const locationParts = apiApartment.location ? apiApartment.location.split(',').map(part => part.trim()).filter(part => part && part !== 'undefined') : [];
    const cleanLocation = locationParts[0] || translate('propertyList.locationTBD', 'Location TBD');
    const cleanCity = locationParts[1] || '';
    
    let stationName: string | undefined = undefined;
    let distanceToStation: number | undefined = undefined;
    
    if (apiApartment.nearbyStations && apiApartment.nearbyStations.length > 0) {
      const nearestStation = apiApartment.nearbyStations.reduce((prev, current) => 
        (prev.walkingMinutes < current.walkingMinutes) ? prev : current
      );
      stationName = nearestStation.name;
      distanceToStation = nearestStation.walkingMinutes;
    }
    
    // Determine property type from apartment type field
    let propertyType: PropertyType = 'apartment';
    if (apiApartment.type) {
      const typeLower = apiApartment.type.toLowerCase();
      if (typeLower.includes('house') || typeLower.includes('home')) {
        propertyType = 'house';
      } else if (typeLower.includes('studio')) {
        propertyType = 'studio';
      } else if (typeLower.includes('commercial') || typeLower.includes('office') || typeLower.includes('shop') || typeLower.includes('retail')) {
        propertyType = 'apartment'; // Commercial properties can be mapped to apartment type
      } else {
        propertyType = 'apartment';
      }
    }
    
    const convertedProperty = {
      id: apiApartment._id,
      title: apiApartment.title,
      description: apiApartment.description,
      price: apiApartment.rent,
      currency: 'JPY',
      location: cleanLocation,
      city: cleanCity,
      propertyType: propertyType,
      apartmentType: apiApartment.layout as ApartmentType,
      distanceToStation: distanceToStation,
      stationName: stationName,
      visaTypes: apiApartment.visaFriendly ? ['work', 'student'] as VisaType[] : ['work'] as VisaType[],
      bedrooms: parseInt(apiApartment.layout.match(/\d+/)?.[0] || '1'),
      bathrooms: 0,
      size: apiApartment.area,
      sizeUnit: 'sqm',
      images: apiApartment.images,
      amenities: apiApartment.furnished ? [translate('propertyList.furnished', 'Furnished')] : [],
      availableFrom: new Date().toISOString().split('T')[0],
      isAvailable: apiApartment.status === 'active',
      isFurnished: apiApartment.furnished,
      hasParking: false,
      hasGarden: false,
      hasBalcony: false,
      isPetFriendly: apiApartment.petFriendly,
      isStudentFriendly: apiApartment.visaFriendly,
      contactInfo: {
        name: apiApartment.agentName || translate('propertyList.propertyAgent', 'Property Agent'),
        email: apiApartment.contactEmail || 'agent@seahome.net',
        phone: apiApartment.contactPhone || '+81-3-1234-5678'
      },
      createdAt: apiApartment.createdAt,
      updatedAt: apiApartment.updatedAt,
      status: apiApartment.status as 'active' | 'applied' | 'sold' | 'rejected'
    };
    return convertedProperty;
  }, [translate]);

  const [rawApartments, setRawApartments] = useState<Apartment[]>([]);

  const convertApartmentsToProperties = useCallback((apartments: Apartment[]): Property[] => {
    return apartments.map(convertApiApartmentToProperty);
  }, [convertApiApartmentToProperty]);

  // Function to fetch apartments from API
  const fetchApartments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apartmentService.getPublicApartments();
      
      if (response.success && response.data) {
        setRawApartments(response.data);
        const properties = response.data.map(convertApiApartmentToProperty);
        setAllProperties(properties);
      } else {
        setRawApartments([]);
        setAllProperties([]);
      }
    } catch (error) {
      console.error('Error fetching apartments:', error);
      message.error(translate('propertyList.fetchError', 'Failed to fetch properties. Please try again.'));
      setRawApartments([]);
      setAllProperties([]);
    } finally {
      setLoading(false);
    }
  }, [translate, convertApiApartmentToProperty]);

  // Re-convert properties when language changes
  useEffect(() => {
    if (rawApartments.length > 0) {
      const properties = rawApartments.map(convertApiApartmentToProperty);
      setAllProperties(properties);
    }
  }, [i18n.language, rawApartments, convertApiApartmentToProperty]);

  // Function to refresh apartments
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchApartments();
    setRefreshing(false);
  }, [fetchApartments]);

  // Load user applications
  useEffect(() => {
    const loadUserApplications = async () => {
      if (!isAuthenticated || !user) {
        setAppliedApartmentIds(new Set());
        return;
      }

      try {
        const response = await apartmentApplicationService.getMyApplications();
        if (response.success && response.data) {
          const applications = Array.isArray(response.data) ? response.data : [response.data];
          const appliedIds = new Set<string>();
          applications.forEach((app: any) => {
            if (app.apartment) {
              const apartmentId = typeof app.apartment === 'object' && app.apartment._id 
                ? app.apartment._id.toString() 
                : app.apartment.toString();
              appliedIds.add(apartmentId);
            }
            if (app.apartmentId) {
              appliedIds.add(app.apartmentId.toString());
            }
            if (app.propertyId) {
              appliedIds.add(app.propertyId.toString());
            }
          });
          setAppliedApartmentIds(appliedIds);
        }
      } catch (error) {
        console.error('Error loading user applications:', error);
        setAppliedApartmentIds(new Set());
      }
    };

    loadUserApplications();
  }, [isAuthenticated, user]);

  // Initial load
  useEffect(() => {
    fetchApartments();
  }, [fetchApartments]);

  // Filter properties for commercial properties
  const commercialProperties = useMemo(() => {
    return allProperties.filter(property => {
      // Exclude properties that are sold
      if (property.status === 'sold') {
        return false;
      }
      
      // Filter for commercial properties - properties with commercial, office, shop, retail in title/description
      const isCommercial = property.title.toLowerCase().includes('commercial') ||
                          property.title.toLowerCase().includes('office') ||
                          property.title.toLowerCase().includes('shop') ||
                          property.title.toLowerCase().includes('retail') ||
                          property.title.toLowerCase().includes('store') ||
                          property.title.toLowerCase().includes('business') ||
                          property.description.toLowerCase().includes('commercial') ||
                          property.description.toLowerCase().includes('office') ||
                          property.description.toLowerCase().includes('shop') ||
                          property.description.toLowerCase().includes('retail') ||
                          property.description.toLowerCase().includes('store') ||
                          property.description.toLowerCase().includes('business');
      
      return isCommercial;
    });
  }, [allProperties]);

  // Filter properties based on search and filters
  const filteredProperties = useMemo(() => {
    let filtered = [...commercialProperties];

    // Commercial type filter
    if (commercialTypeFilter) {
      filtered = filtered.filter(property => {
        const titleLower = (property.title || '').toLowerCase();
        const descLower = (property.description || '').toLowerCase();
        
        switch (commercialTypeFilter) {
          case 'apartment-building-for-sale':
            // Apartment Building For Sale
            return titleLower.includes('apartment building') || 
                   descLower.includes('apartment building') ||
                   (titleLower.includes('apartment') && titleLower.includes('building'));
          case 'commercial-building-for-sale':
            // Commercial Building For Sale
            return titleLower.includes('commercial building') || 
                   descLower.includes('commercial building') ||
                   (titleLower.includes('commercial') && titleLower.includes('building'));
          case 'hotels-ryokans-for-sale':
            // Hotels & Ryokans for Sale
            return titleLower.includes('hotel') || 
                   titleLower.includes('ryokan') ||
                   descLower.includes('hotel') || 
                   descLower.includes('ryokan');
          case 'office-spaces-for-rent':
            // Office Spaces for Rent
            return titleLower.includes('office') || 
                   descLower.includes('office') ||
                   titleLower.includes('office space') ||
                   descLower.includes('office space');
          case 'retail-spaces-for-rent':
            // Retail Spaces for rent
            return titleLower.includes('retail') || 
                   descLower.includes('retail') ||
                   titleLower.includes('shop') ||
                   descLower.includes('shop') ||
                   titleLower.includes('store') ||
                   descLower.includes('store');
          default:
            return true;
        }
      });
    }

    // Search keyword filter
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      filtered = filtered.filter(property => {
        const searchableText = [
          property.title,
          property.description,
          property.location,
          property.city,
          property.propertyType,
          property.apartmentType
        ].filter(Boolean).join(' ').toLowerCase();
        
        return searchableText.includes(keyword);
      });
    }

    // Apply other filters
    if (filters.propertyType && filters.propertyType.length > 0) {
      filtered = filtered.filter(property => 
        filters.propertyType!.includes(property.propertyType)
      );
    }

    if (filters.apartmentType && filters.apartmentType.length > 0) {
      filtered = filtered.filter(property => 
        property.apartmentType && filters.apartmentType!.includes(property.apartmentType)
      );
    }

    if (filters.minPrice !== undefined) {
      filtered = filtered.filter(property => property.price >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      filtered = filtered.filter(property => property.price <= filters.maxPrice!);
    }

    if (filters.bedrooms !== undefined) {
      filtered = filtered.filter(property => property.bedrooms >= filters.bedrooms!);
    }

    if (filters.distanceToStation !== undefined) {
      filtered = filtered.filter(property => 
        property.distanceToStation !== undefined && 
        property.distanceToStation <= filters.distanceToStation!
      );
    }

    if (filters.isFurnished !== undefined) {
      filtered = filtered.filter(property => property.isFurnished === filters.isFurnished);
    }

    if (filters.hasParking !== undefined) {
      filtered = filtered.filter(property => property.hasParking === filters.hasParking);
    }

    if (filters.isPetFriendly !== undefined) {
      filtered = filtered.filter(property => property.isPetFriendly === filters.isPetFriendly);
    }

    if (filters.isStudentFriendly !== undefined) {
      filtered = filtered.filter(property => property.isStudentFriendly === filters.isStudentFriendly);
    }

    // Sort properties
    const sorted = [...filtered].sort((a, b) => {
      switch (sortOrder) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        default:
          return 0;
      }
    });

    return sorted;
  }, [commercialProperties, searchKeyword, filters, sortOrder, commercialTypeFilter]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchKeyword('');
    setCommercialTypeFilter(undefined);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px 16px' }}>
        <Row gutter={[24, 24]}>
          {/* Filters Sidebar */}
          <Col xs={24} lg={6}>
            <Card 
              title={
                <Space>
                  <FilterOutlined />
                  <span>{translate('propertyList.filters.title', 'Filters')}</span>
                </Space>
              }
              extra={
                <Button 
                  type="link" 
                  size="small" 
                  onClick={clearFilters}
                  disabled={Object.keys(filters).length === 0 && !searchKeyword && !commercialTypeFilter}
                >
                  {translate('propertyList.filters.clear', 'Clear')}
                </Button>
              }
              style={{ position: 'sticky', top: 24 }}
            >
              {/* Search */}
              <div style={{ marginBottom: 16 }}>
                <Text strong>{translate('propertyList.search', 'Search')}</Text>
                <Input
                  placeholder={translate('propertyList.searchPlaceholder', 'Search properties...')}
                  prefix={<SearchOutlined />}
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  style={{ marginTop: 8 }}
                  allowClear
                />
              </div>

              <Divider />

              {/* Commercial Property Type Filter */}
              <div style={{ marginBottom: 16 }}>
                <Text strong>Commercial Property Type</Text>
                <Select
                  placeholder="Select commercial property type"
                  style={{ width: '100%', marginTop: 8 }}
                  value={commercialTypeFilter}
                  onChange={(value) => setCommercialTypeFilter(value || undefined)}
                  allowClear
                >
                  <Option value="apartment-building-for-sale">Apartment Building For Sale</Option>
                  <Option value="commercial-building-for-sale">Commercial Building For Sale</Option>
                  <Option value="hotels-ryokans-for-sale">Hotels & Ryokans for Sale</Option>
                  <Option value="office-spaces-for-rent">Office Spaces for Rent</Option>
                  <Option value="retail-spaces-for-rent">Retail Spaces for rent</Option>
                </Select>
              </div>

              <Divider />

              {/* Price Range */}
              <div style={{ marginBottom: 16 }}>
                <Text strong>{translate('propertyList.filters.priceRange', 'Price Range')}</Text>
                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <InputNumber
                    placeholder={translate('propertyList.filters.minPrice', 'Min')}
                    style={{ width: '100%' }}
                    value={filters.minPrice}
                    onChange={(value) => handleFilterChange('minPrice', value || undefined)}
                    formatter={value => `¥${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => Number(value!.replace(/¥\s?|(,*)/g, '')) || 0}
                    min={0}
                  />
                  <InputNumber
                    placeholder={translate('propertyList.filters.maxPrice', 'Max')}
                    style={{ width: '100%' }}
                    value={filters.maxPrice}
                    onChange={(value) => handleFilterChange('maxPrice', value || undefined)}
                    formatter={value => `¥${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => Number(value!.replace(/¥\s?|(,*)/g, '')) || 0}
                    min={0}
                  />
                </div>
              </div>

              <Divider />

              {/* Property Type */}
              <div style={{ marginBottom: 16 }}>
                <Text strong>{translate('propertyList.filters.propertyType', 'Property Type')}</Text>
                <Select
                  mode="multiple"
                  placeholder={translate('propertyList.filters.selectPropertyTypes', 'Select property types')}
                  style={{ width: '100%', marginTop: 8 }}
                  value={filters.propertyType || []}
                  onChange={(value) => handleFilterChange('propertyType', value.length > 0 ? value : undefined)}
                  allowClear
                >
                  <Option value="apartment">{translate('propertyList.filters.apartment', 'Apartment')}</Option>
                  <Option value="house">{translate('propertyList.filters.house', 'House')}</Option>
                  <Option value="studio">{translate('propertyList.filters.studio', 'Studio')}</Option>
                </Select>
              </div>

              {/* Layout Type */}
              <div style={{ marginBottom: 16 }}>
                <Text strong>{translate('propertyList.filters.layout', 'Layout')}</Text>
                <Select
                  mode="multiple"
                  placeholder={translate('propertyList.filters.selectLayout', 'Select layout')}
                  style={{ width: '100%', marginTop: 8 }}
                  value={filters.apartmentType || []}
                  onChange={(value) => handleFilterChange('apartmentType', value.length > 0 ? value : undefined)}
                  allowClear
                >
                  <Option value="1R">{translate('propertyList.filters.1R', '1R')}</Option>
                  <Option value="1K">{translate('propertyList.filters.1K', '1K')}</Option>
                  <Option value="1DK">{translate('propertyList.filters.1DK', '1DK')}</Option>
                  <Option value="1LDK">{translate('propertyList.filters.1LDK', '1LDK')}</Option>
                  <Option value="2K">{translate('propertyList.filters.2K', '2K')}</Option>
                  <Option value="2DK">{translate('propertyList.filters.2DK', '2DK')}</Option>
                  <Option value="2LDK">{translate('propertyList.filters.2LDK', '2LDK')}</Option>
                </Select>
              </div>

              <Divider />

              {/* Bedrooms */}
              <div style={{ marginBottom: 16 }}>
                <Text strong>{translate('propertyList.filters.minimumBedrooms', 'Minimum Bedrooms')}</Text>
                <Select
                  placeholder={translate('propertyList.filters.selectBedrooms', 'Select bedrooms')}
                  style={{ width: '100%', marginTop: 8 }}
                  value={filters.bedrooms}
                  onChange={(value) => handleFilterChange('bedrooms', value || undefined)}
                  allowClear
                >
                  <Option value={1}>{translate('propertyList.filters.oneBedroom', '1 Bedroom')}</Option>
                  <Option value={2}>{translate('propertyList.filters.twoBedrooms', '2 Bedrooms')}</Option>
                  <Option value={3}>{translate('propertyList.filters.threePlusBedrooms', '3+ Bedrooms')}</Option>
                </Select>
              </div>

              <Divider />

              {/* Boolean Filters */}
              <div>
                <Text strong>{translate('propertyList.filters.amenitiesAndFeatures', 'Amenities & Features')}</Text>
                <div style={{ marginTop: 8 }}>
                  <Checkbox
                    checked={filters.isFurnished === true}
                    onChange={(e) => handleFilterChange('isFurnished', e.target.checked ? true : undefined)}
                  >
                    {translate('propertyList.filters.furnished', 'Furnished')}
                  </Checkbox>
                </div>
                <div style={{ marginTop: 8 }}>
                  <Checkbox
                    checked={filters.hasParking === true}
                    onChange={(e) => handleFilterChange('hasParking', e.target.checked ? true : undefined)}
                  >
                    {translate('propertyList.filters.parkingAvailable', 'Parking Available')}
                  </Checkbox>
                </div>
                <div style={{ marginTop: 8 }}>
                  <Checkbox
                    checked={filters.isPetFriendly === true}
                    onChange={(e) => handleFilterChange('isPetFriendly', e.target.checked ? true : undefined)}
                  >
                    {translate('propertyList.filters.petFriendly', 'Pet Friendly')}
                  </Checkbox>
                </div>
                <div style={{ marginTop: 8 }}>
                  <Checkbox
                    checked={filters.isStudentFriendly === true}
                    onChange={(e) => handleFilterChange('isStudentFriendly', e.target.checked ? true : undefined)}
                  >
                    {translate('propertyList.filters.studentFriendly', 'Student Friendly')}
                  </Checkbox>
                </div>
              </div>
            </Card>
          </Col>

          {/* Properties List */}
          <Col xs={24} lg={18}>
            <div>
              <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <Title level={1} style={{ margin: 0, fontSize: '30px' }}>
                    {translate('commercialProperties.title', 'Commercial Properties')}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 14 }}>
                    {filteredProperties.length} {translate('commercialProperties.propertiesFound', 'commercial properties found')}
                  </Text>
                </div>
                <Space>
                  <Button 
                    icon={<ReloadOutlined />} 
                    onClick={handleRefresh}
                    loading={refreshing}
                  >
                    {translate('propertyList.refresh', 'Refresh')}
                  </Button>
                  <Select
                    value={sortOrder}
                    onChange={(value) => setSortOrder(value)}
                    style={{ width: 180 }}
                    placeholder={translate('propertyList.sortBy', 'Sort by')}
                  >
                    <Option value="newest">{translate('propertyList.sort.newestFirst', 'Newest First')}</Option>
                    <Option value="oldest">{translate('propertyList.sort.oldestFirst', 'Oldest First')}</Option>
                    <Option value="price-low">{translate('propertyList.sort.priceLowToHigh', 'Price: Low to High')}</Option>
                    <Option value="price-high">{translate('propertyList.sort.priceHighToLow', 'Price: High to Low')}</Option>
                  </Select>
                </Space>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <Spin size="large" />
                  <div style={{ marginTop: 16 }}>
                    <Text>{translate('propertyList.loadingProperties', 'Loading properties from database...')}</Text>
                  </div>
                </div>
              ) : filteredProperties.length > 0 ? (
                <Row gutter={[16, 16]}>
                  {filteredProperties.map(property => (
                    <Col xs={24} sm={12} md={8} lg={8} xl={8} key={`${property.id}-${i18n.language}`}>
                      <PropertyCard 
                        property={property} 
                        isApplied={appliedApartmentIds.has(property.id)}
                      />
                    </Col>
                  ))}
                </Row>
              ) : (
                <Empty
                  description={commercialProperties.length === 0 ? translate('commercialProperties.noPropertiesAvailable', 'No commercial properties available yet') : translate('propertyList.noProperties', 'No properties match your filters')}
                  style={{ padding: '60px 0' }}
                >
                  {commercialProperties.length === 0 ? null : (
                    <Button type="primary" onClick={clearFilters}>
                      {translate('propertyList.tryAdjusting', 'Try Adjusting Filters')}
                    </Button>
                  )}
                </Empty>
              )}
            </div>
          </Col>
        </Row>
      </div>

      <div style={{ marginTop: '60px' }}>
        <Footer />
      </div>
    </div>
  );
};

export default CommercialPropertiesPage;
