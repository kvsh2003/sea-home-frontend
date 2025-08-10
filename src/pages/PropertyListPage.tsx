import React, { useState, useMemo, useEffect } from 'react';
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
  Spin
} from 'antd';
import { FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import PropertyCard from '../components/PropertyCard';
import Footer from '../components/Footer';
import { SearchFilters, ApartmentType, Property, PropertyType, VisaType } from '../types/Property';
import apartmentService, { Apartment } from '../services/apartmentService';

const { Title, Text } = Typography;
const { Option } = Select;

const PropertyListPage: React.FC = () => {
  const [filters, setFilters] = useState<SearchFilters>({});
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Function to convert API apartment to Property format
  const convertApiApartmentToProperty = (apiApartment: Apartment): Property => {
    const convertedProperty = {
      id: apiApartment._id,
      title: apiApartment.title,
      description: apiApartment.description,
      price: apiApartment.rent,
      currency: 'JPY',
      location: apiApartment.location.split(',')[0] || 'Location TBD',
      city: apiApartment.location.split(',')[1]?.trim() || 'Tokyo',
      propertyType: 'apartment' as PropertyType,
      apartmentType: apiApartment.layout as ApartmentType,
      distanceToStation: 10, // Default value
      stationName: 'Nearest Station', // Default value
      visaTypes: apiApartment.visaFriendly ? ['work', 'student'] as VisaType[] : ['work'] as VisaType[],
      bedrooms: parseInt(apiApartment.layout.match(/\d+/)?.[0] || '1'),
      bathrooms: 0, // No bathroom information in apartment data
      size: apiApartment.size,
      sizeUnit: 'sqm',
      images: apiApartment.images,
      amenities: apiApartment.furnished ? ['Furnished'] : [],
      availableFrom: new Date().toISOString().split('T')[0],
      isAvailable: apiApartment.status === 'active',
      isFurnished: apiApartment.furnished,
      hasParking: false, // Default value
      hasGarden: false, // Default value
      hasBalcony: false, // Default value
      isPetFriendly: apiApartment.petFriendly,
      isStudentFriendly: apiApartment.visaFriendly,
      contactInfo: {
        name: 'Property Agent',
        email: 'agent@seahome.net',
        phone: '+81-3-1234-5678'
      },
      createdAt: apiApartment.createdAt,
      updatedAt: apiApartment.updatedAt
    };
    return convertedProperty;
  };

  // Function to fetch apartments from API
  const fetchApartments = async () => {
    try {
      setLoading(true);
      const response = await apartmentService.getPublicApartments();
      
      if (response.success && response.data) {
        const properties = response.data.map(convertApiApartmentToProperty);
        setAllProperties(properties);
        // Fetched apartments from API
      } else {
        // No apartments found or API error
        setAllProperties([]);
      }
    } catch (error) {
      console.error('Error fetching apartments:', error);
      message.error('Failed to fetch apartments');
      setAllProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Function to refresh apartments
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchApartments();
    setRefreshing(false);
  };

  // Initial load
  useEffect(() => {
    fetchApartments();
  }, []);

  // Check for newly added properties from localStorage (for backward compatibility)
  useEffect(() => {
    const checkForNewProperties = () => {
      try {
        // Checking for new properties
        const pendingNewApartment = localStorage.getItem('pendingNewApartment');
                  // Check pendingNewApartment from localStorage
        
        if (pendingNewApartment) {
          const newApartmentData = JSON.parse(pendingNewApartment);
          // Parsed newApartmentData
          
          // Convert the apartment data to Property format
          const newProperty: Property = {
            id: Date.now().toString(),
            title: newApartmentData.propertyName || 'New Property',
            description: newApartmentData.description || 'Newly added property',
            price: newApartmentData.initialCost || newApartmentData.rent || 0,
            currency: 'JPY',
            location: newApartmentData.location?.split(',')[0] || 'Location TBD',
            city: newApartmentData.location?.split(',')[1]?.trim() || 'Tokyo',
            propertyType: (newApartmentData.propertyType as PropertyType) || 'apartment',
            apartmentType: (newApartmentData.layout as ApartmentType) || '1R',
            distanceToStation: 10, // Default value
            stationName: newApartmentData.stations?.[0]?.name || 'Nearest Station',
            visaTypes: ['work', 'student'], // Default visa types
            bedrooms: newApartmentData.bedrooms || 1,
            bathrooms: 0, // No bathroom information available
            size: newApartmentData.area || 30,
            sizeUnit: 'sqm',
            images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500'], // Default image
            amenities: newApartmentData.amenities || ['Air Conditioning', 'Kitchen'],
            availableFrom: new Date().toISOString().split('T')[0],
            isAvailable: true,
            isFurnished: true,
            hasParking: false,
            hasGarden: false,
            hasBalcony: false,
            isPetFriendly: false,
            isStudentFriendly: true,
            contactInfo: {
              name: newApartmentData.agentName || 'Property Agent',
              email: newApartmentData.contactEmail || 'agent@seahome.net',
              phone: newApartmentData.contactPhone || '+81-3-1234-5678'
            },
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0]
          };

          // Created newProperty

          // Add the new property to the list
          setAllProperties(prev => {
            console.log('PropertyListPage: Current allProperties length:', prev.length);
            // Check if property already exists to avoid duplicates
            const exists = prev.some(p => p.id === newProperty.id);
            if (!exists) {
              // Adding new property to list
              const updatedProperties = [...prev, newProperty];
              console.log('PropertyListPage: Updated properties length:', updatedProperties.length);
              return updatedProperties;
                          } else {
                // Property already exists, not adding
              }
            return prev;
          });

          // Clear the localStorage after processing
          localStorage.removeItem('pendingNewApartment');
          // Cleared pendingNewApartment from localStorage
        } else {
          // No pendingNewApartment found in localStorage
        }
      } catch (error) {
        console.error('Error processing new property:', error);
      }
    };

    // Check immediately
    checkForNewProperties();

    // Also check periodically to catch any missed updates
    const interval = setInterval(checkForNewProperties, 2000);

    // Set up event listener for postMessage
    const handleMessage = (event: MessageEvent) => {
      // Received message
      if (event.data && event.data.type === 'NEW_APARTMENT_ADDED') {
        // Processing NEW_APARTMENT_ADDED message
        // Also try to process the data directly from the message
        if (event.data.apartmentData) {
          // Processing apartmentData from message
          try {
            const newApartmentData = event.data.apartmentData;
            // Processing newApartmentData from message
            
            // Convert the apartment data to Property format
            const newProperty: Property = {
              id: Date.now().toString(),
              title: newApartmentData.propertyName || 'New Property',
              description: newApartmentData.description || 'Newly added property',
              price: newApartmentData.initialCost || newApartmentData.rent || 0,
              currency: 'JPY',
              location: newApartmentData.location?.split(',')[0] || 'Location TBD',
              city: newApartmentData.location?.split(',')[1]?.trim() || 'Tokyo',
              propertyType: (newApartmentData.propertyType as PropertyType) || 'apartment',
              apartmentType: (newApartmentData.layout as ApartmentType) || '1R',
              distanceToStation: 10, // Default value
              stationName: newApartmentData.stations?.[0]?.name || 'Nearest Station',
              visaTypes: ['work', 'student'], // Default visa types
              bedrooms: newApartmentData.bedrooms || 1,
              bathrooms: 0, // No bathroom information available
              size: newApartmentData.area || 30,
              sizeUnit: 'sqm',
              images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500'], // Default image
              amenities: newApartmentData.amenities || ['Air Conditioning', 'Kitchen'],
              availableFrom: new Date().toISOString().split('T')[0],
              isAvailable: true,
              isFurnished: true,
              hasParking: false,
              hasGarden: false,
              hasBalcony: false,
              isPetFriendly: false,
              isStudentFriendly: true,
              contactInfo: {
                name: newApartmentData.agentName || 'Property Agent',
                email: newApartmentData.contactEmail || 'agent@seahome.net',
                phone: newApartmentData.contactPhone || '+81-3-1234-5678'
              },
              createdAt: new Date().toISOString().split('T')[0],
              updatedAt: new Date().toISOString().split('T')[0]
            };

            // Created newProperty from message

            // Add the new property to the list
            setAllProperties(prev => {
              console.log('PropertyListPage: Current allProperties length:', prev.length);
              // Check if property already exists to avoid duplicates
              const exists = prev.some(p => p.id === newProperty.id);
              if (!exists) {
                // Adding new property to list from message
                const updatedProperties = [...prev, newProperty];
                // Updated properties length
                return updatedProperties;
              } else {
                console.log('PropertyListPage: Property already exists, not adding');
              }
              return prev;
            });
          } catch (error) {
            console.error('Error processing apartmentData from message:', error);
          }
        }
        checkForNewProperties();
      }
    };

    // Handle focus events (when user returns to this tab)
    const handleFocus = () => {
              // Tab focused, checking for new properties
      checkForNewProperties();
    };

    // Handle storage events (when localStorage changes in other tabs)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'pendingNewApartment') {
        // Storage changed, checking for new properties
        checkForNewProperties();
      }
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const filteredProperties = useMemo(() => {
    return allProperties.filter(property => {
      // Property type filter
      if (filters.propertyType && filters.propertyType.length > 0) {
        if (!filters.propertyType.includes(property.propertyType)) {
          return false;
        }
      }

      // Apartment type filter
      if (filters.apartmentType && filters.apartmentType.length > 0) {
        if (!property.apartmentType || !filters.apartmentType.includes(property.apartmentType)) {
          return false;
        }
      }

      // Price range filter
      if (filters.minPrice && property.price < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice && property.price > filters.maxPrice) {
        return false;
      }

      // Bedrooms filter
      if (filters.bedrooms && property.bedrooms < filters.bedrooms) {
        return false;
      }

      // Bathrooms filter removed - no bathroom data available

      // City filter
      if (filters.city && !property.city.toLowerCase().includes(filters.city.toLowerCase())) {
        return false;
      }

      // Distance to station filter
      if (filters.distanceToStation && property.distanceToStation) {
        if (property.distanceToStation > filters.distanceToStation) {
          return false;
        }
      }

      // Station name filter
      if (filters.stationName && property.stationName) {
        if (!property.stationName.toLowerCase().includes(filters.stationName.toLowerCase())) {
          return false;
        }
      }

      // Visa type filter
      if (filters.visaTypes && filters.visaTypes.length > 0) {
        if (!property.visaTypes || !filters.visaTypes.some(visaType => 
          property.visaTypes!.includes(visaType) || visaType === 'all'
        )) {
          return false;
        }
      }

      // Boolean filters
      if (filters.isFurnished !== undefined && property.isFurnished !== filters.isFurnished) {
        return false;
      }
      if (filters.hasParking !== undefined && property.hasParking !== filters.hasParking) {
        return false;
      }
      if (filters.isPetFriendly !== undefined && property.isPetFriendly !== filters.isPetFriendly) {
        return false;
      }
      if (filters.isStudentFriendly !== undefined && property.isStudentFriendly !== filters.isStudentFriendly) {
        return false;
      }

      return true;
    });
  }, [filters, allProperties]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const cities = Array.from(new Set(allProperties.map(p => p.city)));

  return (
    <div className="properties-page" style={{ padding: '40px 0' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px' }}>
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Col>
            <Title level={2} className="section-title" style={{ margin: 0 }}>
              Available Properties
            </Title>
            <Text className="section-subtitle">
              Browse through our real properties in Japan
            </Text>
          </Col>
        </Row>

        <Row gutter={[32, 32]}>
          {/* Filters Sidebar */}
          <Col xs={24} md={8} lg={6}>
            <Card 
              title={<><FilterOutlined /> Filters</>} 
              className="properties-filters"
              style={{ position: 'sticky', top: 100 }}
            >
              {allProperties.length === 0 && (
                <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
                  <Text type="secondary">
                    No properties available yet. Add your first property to see it here!
                  </Text>
                </div>
              )}
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                
                {/* Property Type */}
                <div>
                  <Text strong>Property Type</Text>
                  <Select
                    mode="multiple"
                    placeholder="Select property types"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.propertyType}
                    onChange={(value) => handleFilterChange('propertyType', value)}
                  >
                    <Option value="apartment">Apartment</Option>
                    <Option value="house">House</Option>
                    <Option value="studio">Studio</Option>
                    <Option value="shared-room">Shared Room</Option>
                    <Option value="student-housing">Student Housing</Option>
                    <Option value="short-term">Short Term</Option>
                  </Select>
                </div>

                {/* Apartment Type */}
                <div>
                  <Text strong>Apartment Type</Text>
                  <Select
                    mode="multiple"
                    placeholder="Select apartment types"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.apartmentType}
                    onChange={(value) => handleFilterChange('apartmentType', value)}
                  >
                    <Option value="1R">1R</Option>
                    <Option value="1K">1K</Option>
                    <Option value="1DK">1DK</Option>
                    <Option value="1LDK">1LDK</Option>
                    <Option value="2K">2K</Option>
                    <Option value="2DK">2DK</Option>
                    <Option value="2LDK">2LDK</Option>
                    <Option value="3K">3K</Option>
                    <Option value="3DK">3DK</Option>
                    <Option value="3LDK">3LDK</Option>
                    <Option value="4K">4K</Option>
                    <Option value="4DK">4DK</Option>
                    <Option value="4LDK">4LDK</Option>
                    <Option value="5K+">5K+</Option>
                  </Select>
                </div>

                {/* City */}
                <div>
                  <Text strong>City</Text>
                  <Select
                    placeholder="Select city"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.city}
                    onChange={(value) => handleFilterChange('city', value)}
                    allowClear
                  >
                    {cities.map(city => (
                      <Option key={city} value={city}>{city}</Option>
                    ))}
                  </Select>
                </div>

                {/* Station Name */}
                <div>
                  <Text strong>Station Name</Text>
                  <Select
                    placeholder="Select station"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.stationName}
                    onChange={(value) => handleFilterChange('stationName', value)}
                    allowClear
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    <Option value="Shibuya Station">Shibuya Station</Option>
                    <Option value="Shinjuku Station">Shinjuku Station</Option>
                    <Option value="Tokyo Station">Tokyo Station</Option>
                    <Option value="Roppongi Station">Roppongi Station</Option>
                    <Option value="Harajuku Station">Harajuku Station</Option>
                    <Option value="Ikebukuro Station">Ikebukuro Station</Option>
                    <Option value="Ginza Station">Ginza Station</Option>
                    <Option value="Akihabara Station">Akihabara Station</Option>
                    <Option value="Ueno Station">Ueno Station</Option>
                    <Option value="Asakusa Station">Asakusa Station</Option>
                    <Option value="Kyoto Station">Kyoto Station</Option>
                    <Option value="Osaka Station">Osaka Station</Option>
                    <Option value="Namba Station">Namba Station</Option>
                    <Option value="Waseda Station">Waseda Station</Option>
                  </Select>
                </div>

                {/* Visa Type */}
                <div>
                  <Text strong>Visa Type</Text>
                  <Select
                    mode="multiple"
                    placeholder="Select visa types"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.visaTypes}
                    onChange={(value) => handleFilterChange('visaTypes', value)}
                    allowClear
                  >
                    <Option value="tourist">Tourist Visa</Option>
                    <Option value="student">Student Visa</Option>
                    <Option value="work">Work Visa</Option>
                    <Option value="spouse">Spouse Visa</Option>
                    <Option value="permanent-resident">Permanent Resident</Option>
                    <Option value="business">Business Visa</Option>
                    <Option value="working-holiday">Working Holiday Visa</Option>
                    <Option value="specified-skilled-worker">Specified Skilled Worker</Option>
                    <Option value="refugee">Refugee Visa</Option>
                    <Option value="all">All Visa Types</Option>
                  </Select>
                </div>

                {/* Price Range */}
                <div>
                  <Text strong>Price Range (¥)</Text>
                  <div style={{ marginTop: 8 }}>
                    <InputNumber
                      placeholder="Min price"
                      style={{ width: '100%', marginBottom: 8 }}
                      value={filters.minPrice}
                      onChange={(value) => handleFilterChange('minPrice', value)}
                    />
                    <InputNumber
                      placeholder="Max price"
                      style={{ width: '100%' }}
                      value={filters.maxPrice}
                      onChange={(value) => handleFilterChange('maxPrice', value)}
                    />
                  </div>
                </div>

                {/* Bedrooms */}
                <div>
                  <Text strong>Minimum Bedrooms</Text>
                  <Select
                    placeholder="Select bedrooms"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.bedrooms}
                    onChange={(value) => handleFilterChange('bedrooms', value)}
                    allowClear
                  >
                    <Option value={1}>1 Bedroom</Option>
                    <Option value={2}>2 Bedrooms</Option>
                    <Option value={3}>3+ Bedrooms</Option>
                  </Select>
                </div>

                {/* Bathrooms filter removed - no bathroom data available */}

                {/* Distance to Station */}
                <div>
                  <Text strong>Distance to Station (on foot)</Text>
                  <Select
                    placeholder="Select maximum walking time"
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.distanceToStation}
                    onChange={(value) => handleFilterChange('distanceToStation', value)}
                    allowClear
                  >
                    <Option value={5}>5 minutes</Option>
                    <Option value={10}>10 minutes</Option>
                    <Option value={15}>15 minutes</Option>
                    <Option value={20}>20 minutes</Option>
                    <Option value={30}>30 minutes</Option>
                    <Option value={60}>More than 30 minutes</Option>
                  </Select>
                </div>

                <Divider />

                {/* Boolean Filters */}
                <div>
                  <Text strong>Amenities & Features</Text>
                  <div style={{ marginTop: 8 }}>
                    <Checkbox
                      checked={filters.isFurnished}
                      onChange={(e) => handleFilterChange('isFurnished', e.target.checked)}
                    >
                      Furnished
                    </Checkbox>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Checkbox
                      checked={filters.hasParking}
                      onChange={(e) => handleFilterChange('hasParking', e.target.checked)}
                    >
                      Parking Available
                    </Checkbox>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Checkbox
                      checked={filters.isPetFriendly}
                      onChange={(e) => handleFilterChange('isPetFriendly', e.target.checked)}
                    >
                      Pet Friendly
                    </Checkbox>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Checkbox
                      checked={filters.isStudentFriendly}
                      onChange={(e) => handleFilterChange('isStudentFriendly', e.target.checked)}
                    >
                      Student Friendly
                    </Checkbox>
                  </div>
                </div>

                <Button onClick={clearFilters} style={{ width: '100%' }}>
                  Clear All Filters
                </Button>
              </Space>
            </Card>
          </Col>

          {/* Properties Grid */}
          <Col xs={24} md={16} lg={18}>
            <div className="properties-grid">
              <div style={{ marginBottom: 24 }}>
              <Row justify="space-between" align="middle">
                <Col>
                  <Text>
                    {allProperties.length === 0 
                      ? "No properties available yet" 
                      : `Showing ${filteredProperties.length} of ${allProperties.length} properties`
                    }
                  </Text>
                </Col>
                <Col>
                  <Space>
                    <Button
                      size="small"
                      icon={<ReloadOutlined spin={refreshing} />}
                      loading={refreshing}
                      onClick={handleRefresh}
                    >
                      Refresh Properties
                    </Button>
                    <Select
                      defaultValue="newest"
                      style={{ width: 120 }}
                      placeholder="Sort by"
                    >
                      <Option value="newest">Newest First</Option>
                      <Option value="oldest">Oldest First</Option>
                      <Option value="price-low">Price: Low to High</Option>
                      <Option value="price-high">Price: High to Low</Option>
                    </Select>
                  </Space>
                </Col>
              </Row>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>
                  <Text>Loading properties from database...</Text>
                </div>
              </div>
            ) : filteredProperties.length > 0 ? (
              <Row gutter={[24, 24]}>
                {filteredProperties.map(property => (
                  <Col xs={24} sm={12} lg={12} key={property.id}>
                    <PropertyCard property={property} />
                  </Col>
                ))}
              </Row>
            ) : (
              <Empty
                description={allProperties.length === 0 ? "No properties available in database." : "No properties found matching your criteria"}
                style={{ padding: '60px 0' }}
              >
                {allProperties.length === 0 ? null : (
                  <Button type="primary" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                )}
              </Empty>
            )}
            </div>
          </Col>
        </Row>
      </div>

      <Footer />
    </div>
  );
};

export default PropertyListPage; 