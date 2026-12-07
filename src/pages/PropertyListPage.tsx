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

const PropertyListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [filters, setFilters] = useState<SearchFilters>({});
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortOrder, setSortOrder] = useState<string>('newest');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [appliedApartmentIds, setAppliedApartmentIds] = useState<Set<string>>(new Set());

  // Helper function to handle missing translations
  // This function is recreated when 't' changes (when language changes)
  const translate = useCallback((key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  }, [t]);

  // Function to convert API apartment to Property format
  // This function uses translate, so it will use the current language
  const convertApiApartmentToProperty = useCallback((apiApartment: Apartment): Property => {
    // Clean location data to prevent undefined values
    const locationParts = apiApartment.location ? apiApartment.location.split(',').map(part => part.trim()).filter(part => part && part !== 'undefined') : [];
    const cleanLocation = locationParts[0] || translate('propertyList.locationTBD', 'Location TBD');
    const cleanCity = locationParts[1] || '';
    
    // Extract station information from nearbyStations
    let stationName: string | undefined = undefined;
    let distanceToStation: number | undefined = undefined;
    
    if (apiApartment.nearbyStations && apiApartment.nearbyStations.length > 0) {
      // Get the nearest station (lowest walking minutes)
      const nearestStation = apiApartment.nearbyStations.reduce((prev, current) => 
        (prev.walkingMinutes < current.walkingMinutes) ? prev : current
      );
      stationName = nearestStation.name;
      distanceToStation = nearestStation.walkingMinutes;
    }
    
    const convertedProperty = {
      id: apiApartment._id,
      title: apiApartment.title,
      description: apiApartment.description,
      price: apiApartment.rent,
      currency: 'JPY',
      location: cleanLocation,
      city: cleanCity,
      propertyType: 'apartment' as PropertyType,
      apartmentType: apiApartment.layout as ApartmentType,
      distanceToStation: distanceToStation,
      stationName: stationName,
      visaTypes: apiApartment.visaFriendly ? ['work', 'student'] as VisaType[] : ['work'] as VisaType[],
      bedrooms: parseInt(apiApartment.layout.match(/\d+/)?.[0] || '1'),
      bathrooms: 0, // No bathroom information in apartment data
      size: apiApartment.area,
      sizeUnit: 'sqm',
      images: apiApartment.images,
      amenities: apiApartment.furnished ? [translate('propertyList.furnished', 'Furnished')] : [],
      availableFrom: new Date().toISOString().split('T')[0],
      isAvailable: apiApartment.status === 'active',
      isFurnished: apiApartment.furnished,
      hasParking: false, // Default value
      hasGarden: false, // Default value
      hasBalcony: false, // Default value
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

  // Store raw apartment data to re-convert when language changes
  const [rawApartments, setRawApartments] = useState<Apartment[]>([]);

  // Function to convert apartments to properties
  // This needs to be recreated when language changes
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
      // Re-convert all properties with the current language
      const properties = rawApartments.map(convertApiApartmentToProperty);
      setAllProperties(properties);
    }
  }, [i18n.language, rawApartments, convertApiApartmentToProperty]);

  // Listen to language changes to force re-render
  useEffect(() => {
    const handleLanguageChange = () => {
      // Force component to re-render by updating a state
      // This ensures all translate() calls use the new language
      if (rawApartments.length > 0) {
        const properties = rawApartments.map(convertApiApartmentToProperty);
        setAllProperties(properties);
      }
    };

    i18n.on('languageChanged', handleLanguageChange);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [rawApartments, convertApiApartmentToProperty, i18n]);

  // Function to refresh apartments
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchApartments();
    setRefreshing(false);
  }, [fetchApartments]);

  // Load user applications to check which apartments are applied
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
          // Extract apartment IDs from applications
          // Applications have 'apartment' field (ObjectId reference) which might be populated or just an ID
          const appliedIds = new Set<string>();
          applications.forEach((app: any) => {
            // Check for apartment field (could be ObjectId or populated object)
            if (app.apartment) {
              const apartmentId = typeof app.apartment === 'object' && app.apartment._id 
                ? app.apartment._id.toString() 
                : app.apartment.toString();
              appliedIds.add(apartmentId);
            }
            // Also check for apartmentId (in case it's stored differently)
            if (app.apartmentId) {
              appliedIds.add(app.apartmentId.toString());
            }
            // Check for propertyId (alternative field name)
            if (app.propertyId) {
              appliedIds.add(app.propertyId.toString());
            }
          });
          setAppliedApartmentIds(appliedIds);
        }
      } catch (error) {
        console.error('Error loading user applications:', error);
        // Don't show error to user - just silently fail
        setAppliedApartmentIds(new Set());
      }
    };

    loadUserApplications();
  }, [isAuthenticated, user]);

  // Initial load
  useEffect(() => {
    fetchApartments();
  }, [fetchApartments]);

  // Listen for new apartment notifications from PropertyListingPage
  useEffect(() => {
    const handleNewApartment = (event: MessageEvent) => {
      if (event.data.type === 'NEW_APARTMENT_ADDED') {
        console.log('🆕 PropertyListPage: Received new apartment notification:', event.data.apartmentData);
        // Refresh the properties list to show the new apartment
        fetchApartments();
        message.success(translate('propertyList.newPropertyAdded', 'New property added successfully!'));
      }
    };

    // Add event listener for postMessage
    window.addEventListener('message', handleNewApartment);

    // Cleanup
    return () => {
      window.removeEventListener('message', handleNewApartment);
    };
  }, []); // Remove fetchApartments from dependencies to prevent infinite loops

  // Check for newly added properties from localStorage (for backward compatibility)
  useEffect(() => {
    const checkForNewProperties = () => {
      try {
        const pendingNewApartment = localStorage.getItem('pendingNewApartment');
        
        if (pendingNewApartment) {
          const newApartmentData = JSON.parse(pendingNewApartment);
          
          // Convert the apartment data to Property format
          const newProperty: Property = {
            id: Date.now().toString(),
            title: newApartmentData.propertyName || translate('propertyList.newProperty', 'New Property'),
            description: newApartmentData.description || translate('propertyList.newlyAddedProperty', 'Newly added property'),
            price: newApartmentData.initialCost || newApartmentData.rent || 0,
            currency: 'JPY',
            location: newApartmentData.location?.split(',')[0] || translate('propertyList.locationTBD', 'Location TBD'),
            city: newApartmentData.location?.split(',')[1]?.trim() || translate('propertyList.tokyo', 'Tokyo'),
            propertyType: (newApartmentData.propertyType as PropertyType) || 'apartment',
            apartmentType: (newApartmentData.layout as ApartmentType) || '1R',
            distanceToStation: 10,
            stationName: newApartmentData.stations?.[0]?.name || translate('propertyList.nearestStation', 'Nearest Station'),
            visaTypes: ['work', 'student'],
            bedrooms: newApartmentData.bedrooms || 1,
            bathrooms: 0,
            size: newApartmentData.area || 30,
            sizeUnit: 'sqm',
            // No mock images: only show real images if they exist in the payload
            images: Array.isArray(newApartmentData.images)
              ? newApartmentData.images
              : (newApartmentData.image ? [newApartmentData.image] : []),
            amenities: newApartmentData.amenities || [translate('propertyList.airConditioning', 'Air Conditioning'), translate('propertyList.kitchen', 'Kitchen')],
            availableFrom: new Date().toISOString().split('T')[0],
            isAvailable: true,
            isFurnished: true,
            hasParking: false,
            hasGarden: false,
            hasBalcony: false,
            isPetFriendly: false,
            isStudentFriendly: true,
            contactInfo: {
              name: newApartmentData.agentName || translate('propertyList.propertyAgent', 'Property Agent'),
              email: newApartmentData.contactEmail || 'agent@seahome.net',
              phone: '+81-3-1234-5678'
            },
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0]
          };

          // Add the new property to the list (convert using current language)
          const convertedNewProperty = convertApiApartmentToProperty({
            _id: newProperty.id,
            title: newProperty.title,
            description: newProperty.description,
            rent: newProperty.price,
            location: `${newProperty.location}, ${newProperty.city}`,
            layout: newProperty.apartmentType,
            area: newProperty.size,
            furnished: newProperty.isFurnished,
            petFriendly: newProperty.isPetFriendly,
            visaFriendly: newProperty.isStudentFriendly,
            status: newProperty.isAvailable ? 'active' : 'inactive',
            images: newProperty.images,
            agentName: newProperty.contactInfo.name,
            contactEmail: newProperty.contactInfo.email,
            contactPhone: newProperty.contactInfo.phone,
            createdAt: newProperty.createdAt,
            updatedAt: newProperty.updatedAt
          } as Apartment);
          
          setAllProperties(prev => {
            // Check if property already exists to avoid duplicates
            const exists = prev.some(p => p.id === convertedNewProperty.id);
            if (!exists) {
              return [...prev, convertedNewProperty];
            }
            return prev;
          });

          // Clear the localStorage after processing
          localStorage.removeItem('pendingNewApartment');
        }
      } catch (error) {
        console.error('Error processing new property:', error);
      }
    };

    // Check immediately
    checkForNewProperties();

    // Check periodically (every 10 seconds instead of 2 seconds)
    const interval = setInterval(checkForNewProperties, 10000);

    // Handle storage events (when localStorage changes in other tabs)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'pendingNewApartment') {
        checkForNewProperties();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []); // Remove fetchApartments from dependencies to prevent infinite loops

  const filteredProperties = useMemo(() => {
    const filtered = allProperties.filter(property => {
      // Search keyword filter - search across multiple fields with word matching
      if (searchKeyword && searchKeyword.trim()) {
        const keyword = searchKeyword.toLowerCase().trim();
        const searchableText = [
          property.title,
          property.description,
          property.location,
          property.city,
          property.stationName,
          property.propertyType,
          property.apartmentType,
          property.contactInfo?.name,
          property.contactInfo?.email
        ].filter(Boolean).join(' ').toLowerCase();
        
        // Split keyword into words for better matching (all words must match)
        const keywordWords = keyword.split(/\s+/).filter(word => word.length > 0);
        const matchesAllWords = keywordWords.length === 0 || keywordWords.every(word => searchableText.includes(word));
        
        if (!matchesAllWords) {
          return false;
        }
      }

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

      // Price range filter - handle edge cases
      if (filters.minPrice !== undefined && filters.minPrice !== null) {
        if (property.price < filters.minPrice) {
          return false;
        }
      }
      if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
        if (property.price > filters.maxPrice) {
          return false;
        }
      }

      // Bedrooms filter - minimum bedrooms
      if (filters.bedrooms !== undefined && filters.bedrooms !== null) {
        if (property.bedrooms < filters.bedrooms) {
          return false;
        }
      }

      // Bathrooms filter removed - no bathroom data available

      // City filter - check both city and location fields
      if (filters.city) {
        const filterCity = filters.city.toLowerCase().trim();
        const propertyCity = (property.city || '').toLowerCase().trim();
        const propertyLocation = (property.location || '').toLowerCase().trim();
        if (!propertyCity.includes(filterCity) && !propertyLocation.includes(filterCity)) {
          return false;
        }
      }

      // Distance to station filter - handle undefined values properly
      if (filters.distanceToStation !== undefined) {
        if (property.distanceToStation === undefined || property.distanceToStation > filters.distanceToStation) {
          return false;
        }
      }

      // Station name filter - case-insensitive partial match
      if (filters.stationName) {
        const filterStation = filters.stationName.toLowerCase().trim();
        const propertyStation = (property.stationName || '').toLowerCase().trim();
        if (!propertyStation.includes(filterStation)) {
          return false;
        }
      }

      // Visa type filter - handle "all" option correctly
      if (filters.visaTypes && filters.visaTypes.length > 0) {
        // If 'all' is selected, show all properties (don't filter)
        if (filters.visaTypes.includes('all')) {
          // Allow all properties
        } else if (!property.visaTypes || !filters.visaTypes.some(visaType => 
          property.visaTypes!.includes(visaType)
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

    // Sort based on selected sort order
    return filtered.sort((a, b) => {
      switch (sortOrder) {
        case 'newest':
          // Sort by createdAt date: newest first (descending order)
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA; // Descending order (newest first)
        
        case 'oldest':
          // Sort by createdAt date: oldest first (ascending order)
          const dateAOld = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateBOld = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateAOld - dateBOld; // Ascending order (oldest first)
        
        case 'price-low':
          // Sort by price: low to high (ascending order)
          return a.price - b.price;
        
        case 'price-high':
          // Sort by price: high to low (descending order)
          return b.price - a.price;
        
        default:
          // Default to newest first
          const dateADef = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateBDef = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateBDef - dateADef;
      }
    });
  }, [filters, allProperties, sortOrder, searchKeyword]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      // Remove the key if value is undefined, null, or empty array
      if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
        delete newFilters[key];
      } else {
        newFilters[key] = value;
      }
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({});
    setSearchKeyword('');
  };

  const cities = Array.from(new Set(allProperties.map(p => p.city).filter(Boolean)));
  
  // Get unique station names from all properties
  const stationNames = useMemo(() => {
    const stations = allProperties
      .map(p => p.stationName)
      .filter((name): name is string => Boolean(name));
    return Array.from(new Set(stations)).sort();
  }, [allProperties]);

  return (
    <div className="properties-page" style={{ padding: '40px 0 0 0' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px' }}>
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Col>
            <Title level={1} className="section-title" style={{ margin: 0, fontSize: '30px' }}>
              {translate('propertyList.title', 'Properties')}
            </Title>
            <Text className="section-subtitle" style={{ display: 'block', marginTop: '12px' }}>
              {translate('propertyList.subtitle', 'Find your perfect home in Japan')}
            </Text>
          </Col>
          <Col>
            <Space size="middle">
              {/* Search Bar - Smaller in right corner */}
              <Input
                size="small"
                placeholder={translate('propertyList.searchPlaceholder', 'Search properties...')}
                prefix={<SearchOutlined style={{ color: '#999', fontSize: '14px' }} />}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                allowClear
                style={{
                  borderRadius: '6px',
                  fontSize: '13px',
                  height: '32px',
                  width: '250px'
                }}
              />
              <Button 
                type="primary" 
                icon={<ReloadOutlined />} 
                onClick={handleRefresh}
                loading={refreshing}
                size="small"
              >
                {translate('propertyList.refresh', 'Refresh')}
              </Button>
            </Space>
          </Col>
        </Row>

        <Row gutter={[32, 32]}>
          {/* Filters Sidebar */}
          <Col xs={24} md={8} lg={6}>
            <Card 
              title={<><FilterOutlined /> {translate('propertyList.filters.title', 'Filters')}</>} 
              className="properties-filters"
              style={{ position: 'sticky', top: 100 }}
            >
              {allProperties.length === 0 && (
                <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
                  <Text type="secondary">
                    {translate('propertyList.noPropertiesAvailable', 'No properties available yet. Add your first property to see it here!')}
                  </Text>
                </div>
              )}
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                {/* Search Bar */}
                <div>
                  <Text strong>{translate('propertyList.search', 'Search')}</Text>
                  <Input
                    placeholder={translate('propertyList.searchPlaceholder', 'Search properties...')}
                    prefix={<SearchOutlined />}
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    style={{ marginTop: 8 }}
                    allowClear
                    onPressEnter={() => {
                      // Trigger search on Enter key
                      console.log('Search triggered:', searchKeyword);
                    }}
                  />
                </div>

                <Divider />

                {/* Property Type */}
                <div>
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
                    <Option value="shared-room">{translate('propertyList.filters.sharedRoom', 'Shared Room')}</Option>
                    <Option value="student-housing">{translate('propertyList.filters.studentHousing', 'Student Housing')}</Option>
                    <Option value="short-term">{translate('propertyList.filters.shortTerm', 'Short Term')}</Option>
                  </Select>
                </div>

                {/* Apartment Type */}
                <div>
                  <Text strong>{translate('propertyList.filters.apartmentType', 'Apartment Type')}</Text>
                  <Select
                    mode="multiple"
                    placeholder={translate('propertyList.filters.selectApartmentTypes', 'Select apartment types')}
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.apartmentType || []}
                    onChange={(value) => handleFilterChange('apartmentType', value.length > 0 ? value : undefined)}
                    allowClear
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
                  <Text strong>{translate('propertyList.filters.city', 'City')}</Text>
                  <Select
                    placeholder={translate('propertyList.filters.selectCity', 'Select city')}
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.city}
                    onChange={(value) => handleFilterChange('city', value || undefined)}
                    allowClear
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {cities.map(city => (
                      <Option key={city} value={city}>{city}</Option>
                    ))}
                  </Select>
                </div>

                {/* Station Name */}
                <div>
                  <Text strong>{translate('propertyList.filters.stationName', 'Station Name')}</Text>
                  <Select
                    placeholder={translate('propertyList.filters.selectStation', 'Select station')}
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.stationName}
                    onChange={(value) => handleFilterChange('stationName', value || undefined)}
                    allowClear
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {stationNames.map(station => (
                      <Option key={station} value={station}>{station}</Option>
                    ))}
                  </Select>
                </div>

                {/* Visa Type */}
                <div>
                  <Text strong>{translate('propertyList.filters.visaType', 'Visa Type')}</Text>
                  <Select
                    mode="multiple"
                    placeholder={translate('propertyList.filters.selectVisaTypes', 'Select visa types')}
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.visaTypes || []}
                    onChange={(value) => handleFilterChange('visaTypes', value.length > 0 ? value : undefined)}
                    allowClear
                  >
                    <Option value="tourist">{translate('propertyList.filters.touristVisa', 'Tourist Visa')}</Option>
                    <Option value="student">{translate('propertyList.filters.studentVisa', 'Student Visa')}</Option>
                    <Option value="work">{translate('propertyList.filters.workVisa', 'Work Visa')}</Option>
                    <Option value="spouse">{translate('propertyList.filters.spouseVisa', 'Spouse Visa')}</Option>
                    <Option value="permanent-resident">{translate('propertyList.filters.permanentResident', 'Permanent Resident')}</Option>
                    <Option value="business">{translate('propertyList.filters.businessVisa', 'Business Visa')}</Option>
                    <Option value="working-holiday">{translate('propertyList.filters.workingHolidayVisa', 'Working Holiday Visa')}</Option>
                    <Option value="specified-skilled-worker">{translate('propertyList.filters.specifiedSkilledWorker', 'Specified Skilled Worker')}</Option>
                    <Option value="refugee">{translate('propertyList.filters.refugeeVisa', 'Refugee Visa')}</Option>
                    <Option value="all">{translate('propertyList.filters.allVisaTypes', 'All Visa Types')}</Option>
                  </Select>
                </div>

                {/* Price Range */}
                <div>
                  <Text strong>{translate('propertyList.filters.priceRange', 'Price Range (¥)')}</Text>
                  <div style={{ marginTop: 8 }}>
                    <InputNumber
                      placeholder={translate('propertyList.filters.minPrice', 'Min price')}
                      style={{ width: '100%', marginBottom: 8 }}
                      value={filters.minPrice}
                      onChange={(value) => handleFilterChange('minPrice', value || undefined)}
                      min={0}
                      formatter={(value) => value ? `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                      parser={(value) => {
                        const parsed = value ? value.replace(/¥\s?|(,*)/g, '') : '';
                        return parsed ? Number(parsed) : 0;
                      }}
                    />
                    <InputNumber
                      placeholder={translate('propertyList.filters.maxPrice', 'Max price')}
                      style={{ width: '100%' }}
                      value={filters.maxPrice}
                      onChange={(value) => handleFilterChange('maxPrice', value || undefined)}
                      min={0}
                      formatter={(value) => value ? `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                      parser={(value) => {
                        const parsed = value ? value.replace(/¥\s?|(,*)/g, '') : '';
                        return parsed ? Number(parsed) : 0;
                      }}
                    />
                  </div>
                </div>

                {/* Bedrooms */}
                <div>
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

                {/* Bathrooms filter removed - no bathroom data available */}

                {/* Distance to Station */}
                <div>
                  <Text strong>{translate('propertyList.filters.distanceToStation', 'Distance to Station (on foot)')}</Text>
                  <Select
                    placeholder={translate('propertyList.filters.selectMaxWalkingTime', 'Select maximum walking time')}
                    style={{ width: '100%', marginTop: 8 }}
                    value={filters.distanceToStation}
                    onChange={(value) => handleFilterChange('distanceToStation', value || undefined)}
                    allowClear
                  >
                    <Option value={5}>{translate('propertyList.filters.fiveMinutes', '5 minutes')}</Option>
                    <Option value={10}>{translate('propertyList.filters.tenMinutes', '10 minutes')}</Option>
                    <Option value={15}>{translate('propertyList.filters.fifteenMinutes', '15 minutes')}</Option>
                    <Option value={20}>{translate('propertyList.filters.twentyMinutes', '20 minutes')}</Option>
                    <Option value={30}>{translate('propertyList.filters.thirtyMinutes', '30 minutes')}</Option>
                    <Option value={60}>{translate('propertyList.filters.moreThanThirtyMinutes', 'More than 30 minutes')}</Option>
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

                <Button onClick={clearFilters} style={{ width: '100%' }}>
                  {translate('propertyList.filters.clearAll', 'Clear All Filters')}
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
                      ? translate('propertyList.noPropertiesAvailable', 'No properties available yet')
                      : translate('propertyList.showingProperties', `Showing ${filteredProperties.length} of ${allProperties.length} properties`)
                    }
                  </Text>
                </Col>
                <Col>
                  <Space>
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
                </Col>
              </Row>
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
                description={allProperties.length === 0 ? translate('propertyList.noPropertiesAvailable', 'No properties available yet') : translate('propertyList.noProperties', 'No properties match your filters')}
                style={{ padding: '60px 0' }}
              >
                {allProperties.length === 0 ? null : (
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

export default PropertyListPage; 